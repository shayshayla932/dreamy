# Configures the generated Capacitor iOS project for Puff:
# - Sign in with Apple entitlement
# - the home-screen widget extension in ios-widget/, sharing data through an App Group
# - the launch screen picture
# - display name, permission texts, export compliance
# Runs on the macOS CI runner (needs the "xcodeproj" gem).
require "xcodeproj"
require "fileutils"
require "json"

root = File.expand_path("../ios/App", __dir__)
project_path = File.join(root, "App.xcodeproj")
project = Xcodeproj::Project.open(project_path)
target = project.targets.find { |t| t.name == "App" } or abort("App target not found")

# entitlements
ent_path = File.join(root, "App", "App.entitlements")
File.write(ent_path, <<~PLIST)
  <?xml version="1.0" encoding="UTF-8"?>
  <!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
  <plist version="1.0">
  <dict>
    <key>com.apple.developer.applesignin</key>
    <array><string>Default</string></array>
    <key>com.apple.security.application-groups</key>
    <array><string>group.com.shaygu.puff</string></array>
  </dict>
  </plist>
PLIST
group = project.main_group.find_subpath("App", false)
group.new_file("App.entitlements") unless group.files.any? { |f| f.path == "App.entitlements" }
target.build_configurations.each do |config|
  config.build_settings["CODE_SIGN_ENTITLEMENTS"] = "App/App.entitlements"
  config.build_settings["PRODUCT_BUNDLE_IDENTIFIER"] = "com.shaygu.puff"
  config.build_settings["MARKETING_VERSION"] = ENV.fetch("PUFF_VERSION_NAME", "2.0.0")
  config.build_settings["CURRENT_PROJECT_VERSION"] = ENV.fetch("PUFF_BUILD_NUMBER", "20")
  config.build_settings["TARGETED_DEVICE_FAMILY"] = "1" # iPhone only for v1
end

# ---------- home-screen widgets ----------
# Sources stay in ios-widget/ and assets/, outside the generated project, so a fresh ios/ folder loses nothing.
repo = File.expand_path("..", __dir__)
version = target.build_configurations.first.build_settings
widget = project.targets.find { |t| t.name == "PuffWidgets" }
unless widget
  widget = project.new_target(:app_extension, "PuffWidgets", :ios, "17.0", nil, :swift)
  target.add_dependency(widget)
  embed = target.new_copy_files_build_phase("Embed Foundation Extensions")
  embed.symbol_dst_subfolder_spec = :plug_ins
  embed.add_file_reference(widget.product_reference).settings = { "ATTRIBUTES" => ["RemoveHeadersOnCopy"] }
end
widget.build_configurations.each do |config|
  config.build_settings.merge!(
    "PRODUCT_NAME" => "$(TARGET_NAME)",
    "PRODUCT_BUNDLE_IDENTIFIER" => "com.shaygu.puff.widgets",
    "INFOPLIST_FILE" => "../../ios-widget/Info.plist",
    "GENERATE_INFOPLIST_FILE" => "NO",
    "CODE_SIGN_ENTITLEMENTS" => "../../ios-widget/PuffWidgets.entitlements",
    "CODE_SIGN_STYLE" => "Automatic",
    "SWIFT_VERSION" => "5.0",
    "IPHONEOS_DEPLOYMENT_TARGET" => "17.0",
    "TARGETED_DEVICE_FAMILY" => "1",
    "MARKETING_VERSION" => version["MARKETING_VERSION"],
    "CURRENT_PROJECT_VERSION" => version["CURRENT_PROJECT_VERSION"],
    "SKIP_INSTALL" => "YES",
    "LD_RUNPATH_SEARCH_PATHS" => ["$(inherited)", "@executable_path/Frameworks", "@executable_path/../../Frameworks"]
  )
end
shelf = project.main_group.find_subpath("PuffWidgets", true)
add = lambda do |path, to, phase|
  full = File.join(repo, path)
  ref = shelf.files.find { |f| f.real_path.to_s == full } || shelf.new_reference(full)
  list = phase == :source ? to.source_build_phase : to.resources_build_phase
  list.add_file_reference(ref, true)
end
%w[PuffStore PuffWidgetState PuffWidgetArt PuffWidgets].each { |f| add.call("ios-widget/#{f}.swift", widget, :source) }
%w[PuffStore PuffWidgetPlugin].each { |f| add.call("ios-widget/#{f}.swift", target, :source) }
pictures = Dir.chdir(repo) { Dir["assets/crayon/{art,line,wd,wl,st}_*.webp"] + %w[assets/crayon/sc_blush.webp assets/crayon/puff_pink.webp] }
(pictures.sort + %w[copy.json puff_head.ttf puff_text.ttf puff_hand.ttf].map { |f| "assets/widgets/#{f}" }).each { |f| add.call(f, widget, :resource) }

# the app's own view controller registers the plugin that feeds the widgets
board = File.join(root, "App", "Base.lproj", "Main.storyboard")
xml = File.read(board)
unless xml.include?("PuffViewController")
  changed = xml.sub(/customClass="CAPBridgeViewController" customModule="Capacitor"/, 'customClass="PuffViewController" customModule="App" customModuleProvider="target"')
  abort("Main.storyboard has changed, connect PuffViewController by hand") if changed == xml
  File.write(board, changed)
end

# launch screen: Puff on the hill, by day or by night, in place of Capacitor's own picture
splash = File.join(root, "App", "Assets.xcassets", "Splash.imageset")
abort("Splash.imageset not found") unless Dir.exist?(splash)
%w[splash splash-dark].each { |f| FileUtils.cp(File.join(repo, "scripts/ios-splash", "#{f}.jpg"), splash) }
dark = [{ "appearance" => "luminosity", "value" => "dark" }]
File.write(File.join(splash, "Contents.json"), JSON.pretty_generate(
  "images" => [{ "idiom" => "universal", "filename" => "splash.jpg" }, { "idiom" => "universal", "filename" => "splash-dark.jpg", "appearances" => dark }],
  "info" => { "author" => "xcode", "version" => 1 }
))

project.save
puts "Configured #{project_path}"
