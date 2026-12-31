import UIKit

/// Draws one sheet with the iOS widgets for the pull request check. Not part of the app.
@main
enum Draw {
    static func main() throws {
        let calendar = Calendar(identifier: .gregorian)
        func at(_ hour: Int) -> Date { calendar.date(from: DateComponents(year: 2026, month: 6, day: 18, hour: hour, minute: 20))! }
        func state(_ hour: Int, count: Int = 0, line: String = "I am already enough as I am", art: String = "flower", lang: String = "en") -> PuffWidgetState {
            let arts = ["flower", "heart", "path", "orange", "moon", "door"]
            var days: [String: String] = [:]
            for (i, a) in arts.enumerated() { days[PuffWidgetState.key(calendar.date(byAdding: .day, value: -1 - i, to: at(12))!)] = a }
            let app: [String: Any] = [
                "lang": lang, "line": line, "art": art, "streak": 12, "last": "2026-06-17", "today": "2026-06-18", "count": count,
                "days": days, "lines": [["t": "Tonight I will sleep deeply", "a": "moon"]],
            ]
            return PuffWidgetState(app: app, browse: 0, now: at(hour), allCopy: PuffWidgetState.readCopy)
        }
        let small = CGSize(width: 158, height: 158), medium = CGSize(width: 338, height: 158), large = CGSize(width: 338, height: 354)
        let rows: [[(Bool, CGSize, PuffWidgetState)]] = [
            [(true, small, state(8)), (true, small, state(18)), (true, small, state(23)), (true, small, state(13, count: 14)), (true, small, state(13, count: 33))],
            [(true, medium, state(8)), (true, medium, state(18, count: 21))],
            [(true, large, state(13, count: 14)), (true, large, state(22, count: 33))],
            [(false, small, state(9)), (false, small, state(9, count: 14)), (false, small, state(9, count: 33, line: "The right work is finding me", art: "door")),
             (false, small, state(9, count: 20, line: "Tonight I will sleep deeply", art: "moon")), (false, small, state(9, count: 14, line: "我本来的样子，就已经足够好", lang: "zh"))],
            [(false, medium, state(9)), (false, medium, state(9, count: 14))],
            [(false, large, state(9, count: 14)), (false, large, state(9, count: 33, line: "Good people find their way to me", art: "rainbow"))],
        ]
        let gap: CGFloat = 12, height = rows.reduce(gap) { $0 + $1[0].1.height + gap }
        let format = UIGraphicsImageRendererFormat()
        format.scale = 2
        let sheet = UIGraphicsImageRenderer(size: CGSize(width: 870, height: height), format: format).image { context in
            UIColor(white: 0.6, alpha: 1).setFill()
            context.fill(CGRect(x: 0, y: 0, width: 870, height: height))
            var y = gap
            for row in rows {
                var x = gap
                for (checkin, size, s) in row {
                    let picture = checkin ? PuffWidgetArt.checkin(size, scale: 3, s) : PuffWidgetArt.line(size, scale: 3, s)
                    let box = CGRect(origin: CGPoint(x: x, y: y), size: size)
                    context.cgContext.saveGState()
                    UIBezierPath(roundedRect: box, cornerRadius: 22).addClip()
                    picture.draw(in: box)
                    context.cgContext.restoreGState()
                    x += size.width + gap
                }
                y += row[0].1.height + gap
            }
        }
        try sheet.jpegData(compressionQuality: 0.8)!.write(to: URL(fileURLWithPath: CommandLine.arguments[1]).appendingPathComponent("ios-widgets.jpg"))
    }
}
