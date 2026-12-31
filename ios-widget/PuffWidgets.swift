import AppIntents
import SwiftUI
import WidgetKit

@main
struct PuffWidgets: WidgetBundle {
    var body: some Widget {
        CheckinWidget()
        LineWidget()
    }
}

struct PuffEntry: TimelineEntry {
    let date: Date
}

struct PuffProvider: TimelineProvider {
    func placeholder(in context: Context) -> PuffEntry { PuffEntry(date: Date()) }

    func getSnapshot(in context: Context, completion: @escaping (PuffEntry) -> Void) { completion(PuffEntry(date: Date())) }

    /// One entry for every time of day that looks different, about a day ahead.
    func getTimeline(in context: Context, completion: @escaping (Timeline<PuffEntry>) -> Void) {
        let now = Date()
        let entries = ([now] + PuffWidgetState.changes(after: now, count: 5)).map { PuffEntry(date: $0) }
        completion(Timeline(entries: entries, policy: .atEnd))
    }
}

/// "Show another line": stays on the home screen, and today's line is back tomorrow.
struct NextLineIntent: AppIntent {
    static var title: LocalizedStringResource = "Show another line"
    static var isDiscoverable = false

    func perform() async throws -> some IntentResult {
        PuffStore.browseNext(PuffWidgetState.key(Date()))
        return .result()
    }
}

/// The drawing, in full color even when the home screen is tinted.
struct PuffPicture: View {
    let image: UIImage

    var body: some View {
        Group {
            if #available(iOS 18.0, *) {
                Image(uiImage: image).resizable().widgetAccentedRenderingMode(.fullColor)
            } else {
                Image(uiImage: image).resizable()
            }
        }
        .containerBackground(.white, for: .widget)
    }
}

struct CheckinWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "checkin", provider: PuffProvider()) { CheckinView(entry: $0) }
            .configurationDisplayName("Check in with Puff")
            .description("Puff waits for you, with your streak and your week.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
            .contentMarginsDisabled()
            .containerBackgroundRemovable(false)
    }
}

struct CheckinView: View {
    let entry: PuffEntry
    @Environment(\.displayScale) private var scale

    var body: some View {
        let s = PuffWidgetState.read(at: entry.date)
        GeometryReader { g in
            PuffPicture(image: PuffWidgetArt.checkin(g.size, scale: g.size.height > 250 ? min(scale, 2.5) : scale, s))
        }
        .accessibilityElement()
        .accessibilityLabel("\(s.headline.replacingOccurrences(of: "\n", with: " ")). \(s.note). \(s.fill(s.word("streakLabel")))")
    }
}

struct LineWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "line", provider: PuffProvider()) { LineView(entry: $0) }
            .configurationDisplayName("Today’s line")
            .description("Your affirmation, colored in as you practice.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
            .contentMarginsDisabled()
            .containerBackgroundRemovable(false)
    }
}

struct LineView: View {
    let entry: PuffEntry
    @Environment(\.displayScale) private var scale
    @Environment(\.widgetFamily) private var family

    var body: some View {
        let s = PuffWidgetState.read(at: entry.date)
        GeometryReader { g in
            PuffPicture(image: PuffWidgetArt.line(g.size, scale: g.size.height > 250 ? min(scale, 2.5) : scale, s))
        }
        .accessibilityElement()
        .accessibilityLabel("\(s.line). \(s.strokesNote)")
        .overlay(alignment: family == .systemLarge ? .topTrailing : .bottomLeading) {
            if s.canBrowse, family != .systemSmall {
                Button(intent: NextLineIntent()) { Color.clear.frame(width: 64, height: 62).contentShape(Rectangle()) }
                    .buttonStyle(.plain)
                    .accessibilityLabel(s.word("next"))
            }
        }
    }
}
