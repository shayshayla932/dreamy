import Foundation

/// What both widgets show at one moment. The app may not have been opened for days, so the streak
/// and the state of today are worked out again here instead of trusting the last sync.
/// android/.../PuffWidgetState.java follows the same rules; change both together.
struct PuffWidgetState {
    static let strokes = 33
    static let milestones = [7, 14, 21, 30, 50, 100, 200, 365]

    struct Day {
        var label = ""
        var art = ""
        var active = false
        var today = false
    }

    var mood = "first"
    var headline = ""
    var note = ""
    var scene = "day" // day, evening or night
    var face = "awake" // awake, happy or asleep
    var count = 0
    var streak = 0
    var done = false
    var wide = false // Puff wears something that reaches past its body, so it is drawn a little smaller
    var week: [Day] = []

    var line = ""
    var art = "flower"
    var strokesNote = ""
    var browsing = false
    var canBrowse = false
    var copy: [String: Any] = [:]

    static func key(_ date: Date) -> String {
        let c = Calendar(identifier: .gregorian).dateComponents([.year, .month, .day], from: date)
        return String(format: "%04d-%02d-%02d", c.year ?? 0, c.month ?? 0, c.day ?? 0)
    }

    static func read(at now: Date) -> PuffWidgetState {
        PuffWidgetState(app: PuffStore.state, browse: PuffStore.browse(key(now)), now: now, allCopy: readCopy)
    }

    init(app: [String: Any], browse: Int, now: Date, allCopy: [String: Any]) {
        let calendar = Calendar(identifier: .gregorian)
        func ago(_ n: Int) -> Date { calendar.date(byAdding: .day, value: -n, to: now) ?? now }
        copy = allCopy[app["lang"] as? String == "zh" ? "zh" : "en"] as? [String: Any] ?? [:]
        let today = Self.key(now)

        // on iOS every stroke is made in the app, so the count comes with the sync and only holds for that day
        count = app["today"] as? String == today ? app["count"] as? Int ?? 0 : 0
        wide = app["wide"] as? Bool ?? false
        let days = app["days"] as? [String: String] ?? [:]
        let last = app["last"] as? String ?? ""
        let synced = app["streak"] as? Int ?? 0
        let active = count > 0 || days[today] != nil || last == today
        done = count >= Self.strokes || app["full"] as? String == today
        streak = last == today ? max(1, synced) : (last == Self.key(ago(1)) ? synced : 0) + (active ? 1 : 0)

        let hour = calendar.component(.hour, from: now)
        let night = hour >= 21 || hour < 5
        let asleep = hour >= 23 || hour < 5
        scene = night ? "night" : hour >= 17 ? "evening" : "day"

        if done { mood = Self.milestones.contains(streak) ? "milestone" : night ? "goodnight" : "done" }
        else if count > 0 { mood = "started" }
        else if active { mood = "noted" }
        else if last.isEmpty { mood = "first" }
        else if asleep { mood = "asleep" }
        else if streak == 0 { mood = "back" }
        else { mood = night ? "late" : hour >= 17 ? "evening" : hour >= 11 ? "day" : "morning" }
        face = mood == "asleep" || (done && night) ? "asleep" : active ? "happy" : "awake"

        let words = (copy["checkin"] as? [String: [String]])?[mood] ?? ["", ""]
        headline = fill(words[0])
        note = fill(words[1])

        let names = copy["week"] as? [String] ?? []
        let fallback = app["art"] as? String ?? "flower"
        week = (0..<7).reversed().map { i in
            let date = ago(i), k = Self.key(date)
            let weekday = calendar.component(.weekday, from: date) - 1
            let on = days[k] != nil || (i == 0 && active)
            return Day(label: weekday < names.count ? names[weekday] : "", art: days[k] ?? (on ? fallback : ""), active: on, today: i == 0)
        }

        line = (app["line"] as? String ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        art = fallback
        let lines = app["lines"] as? [[String: String]] ?? []
        canBrowse = !lines.isEmpty && !line.isEmpty
        let at = canBrowse ? browse % (lines.count + 1) : 0
        if at > 0 {
            browsing = true
            line = lines[at - 1]["t"] ?? line
            art = lines[at - 1]["a"] ?? "flower"
        }
        if line.isEmpty { line = word("line") }
        // a tap opens the app here, so the empty page invites instead of promising a stroke
        strokesNote = fill(word(browsing ? "saved" : done ? "strokesAll" : count > 0 ? "strokes" : "strokes0"))
    }

    func word(_ key: String) -> String { copy[key] as? String ?? "" }

    func fill(_ text: String) -> String {
        text.replacingOccurrences(of: "{n}", with: String(count))
            .replacingOccurrences(of: "{left}", with: String(max(0, Self.strokes - count)))
            .replacingOccurrences(of: "{streak}", with: String(streak))
    }

    /// The next moments at which the widgets look different.
    static func changes(after now: Date, count: Int) -> [Date] {
        let calendar = Calendar.current
        var out: [Date] = []
        var at = now
        while out.count < count {
            let next = [0, 5, 11, 17, 21, 23].compactMap {
                calendar.nextDate(after: at, matching: DateComponents(hour: $0, minute: 0, second: 0), matchingPolicy: .nextTime)
            }.min()
            guard let next else { break }
            out.append(next)
            at = next
        }
        return out
    }

    static let readCopy: [String: Any] = {
        guard let url = PuffWidgetArt.file("copy", "json"), let data = try? Data(contentsOf: url) else { return [:] }
        return (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] ?? [:]
    }()
}
