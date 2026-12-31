import Foundation

/// What the app shares with its widgets, in the App Group both can read.
/// The Android twin is AffirmStore.java.
enum PuffStore {
    static let group = "group.com.shaygu.puff"
    static let faces = ["awake", "happy", "asleep"]

    static var defaults: UserDefaults { UserDefaults(suiteName: group) ?? .standard }

    static func syncState(_ json: String) -> Bool {
        guard json.utf8.count <= 60_000, let data = json.data(using: .utf8),
              (try? JSONSerialization.jsonObject(with: data)) is [String: Any] else { return false }
        defaults.set(json, forKey: "state")
        return true
    }

    static var state: [String: Any] {
        guard let data = defaults.string(forKey: "state")?.data(using: .utf8) else { return [:] }
        return (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] ?? [:]
    }

    /// How many times "show another line" was tapped today. A new day starts at today's line again.
    static func browse(_ day: String) -> Int {
        defaults.string(forKey: "browse_day") == day ? defaults.integer(forKey: "browse") : 0
    }

    static func browseNext(_ day: String) {
        let next = browse(day) + 1
        defaults.set(day, forKey: "browse_day")
        defaults.set(next, forKey: "browse")
    }

    /// Puff as dressed in the app, one picture per face.
    static func puffURL(_ face: String) -> URL? {
        FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: group)?
            .appendingPathComponent("widget_puff_\(face).png")
    }

    static func savePuff(_ face: String, base64: String) -> Bool {
        guard faces.contains(face), base64.utf8.count <= 3_000_000,
              let png = Data(base64Encoded: base64), png.count > 100, let url = puffURL(face) else { return false }
        return (try? png.write(to: url, options: .atomic)) != nil
    }
}
