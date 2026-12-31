import Capacitor
import WidgetKit

/// The app's side of the widgets: puff-widget.js calls it as Capacitor.Plugins.PuffWidget.
@objc(PuffWidgetPlugin)
class PuffWidgetPlugin: CAPPlugin, CAPBridgedPlugin {
    let identifier = "PuffWidgetPlugin"
    let jsName = "PuffWidget"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "syncState", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "savePuff", returnType: CAPPluginReturnPromise),
    ]

    @objc func syncState(_ call: CAPPluginCall) {
        let ok = PuffStore.syncState(call.getString("json") ?? "")
        if ok { WidgetCenter.shared.reloadAllTimelines() }
        call.resolve(["ok": ok])
    }

    @objc func savePuff(_ call: CAPPluginCall) {
        call.resolve(["ok": PuffStore.savePuff(call.getString("face") ?? "", base64: call.getString("png") ?? "")])
    }
}

class PuffViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(PuffWidgetPlugin())
    }
}
