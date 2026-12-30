// Um dedo de verdade para o iPhone simulado: le roteiro.json e faz os toques. Medidas em fracao da tela.
import XCTest
struct Passo: Decodable { let faz: String; let de: [Double]?; let ate: [Double]?; let vel: Double?; let segura: Double?; let s: Double?; let nome: String?; let escala: Double? }
struct Cena: Decodable { let nome: String; let url: String; let safari: Bool?; let passos: [Passo] }
final class Dedo: XCTestCase {
  func testRoteiro() throws {
    continueAfterFailure = true
    let f = Bundle(for: Dedo.self).url(forResource: "roteiro", withExtension: "json")!, cenas = try JSONDecoder().decode([Cena].self, from: Data(contentsOf: f))
    try? FileManager.default.createDirectory(atPath: "/tmp/fotos", withIntermediateDirectories: true)
    for c in cenas {
      let naSafari = c.safari == true, app = naSafari ? XCUIApplication(bundleIdentifier: "com.apple.mobilesafari") : XCUIApplication()
      if naSafari { app.launch(); Thread.sleep(forTimeInterval: 4); XCUIDevice.shared.system.open(URL(string: c.url)!) } else { app.launchArguments = [c.url]; app.launch() }
      let p = { (v: [Double]) in app.coordinate(withNormalizedOffset: CGVector(dx: v[0], dy: v[1])) }
      for x in c.passos {
        switch x.faz {
        case "espera": Thread.sleep(forTimeInterval: x.s ?? 1)
        case "arrasta": p(x.de!).press(forDuration: x.s ?? 0.02, thenDragTo: p(x.ate!), withVelocity: XCUIGestureVelocity(rawValue: CGFloat(x.vel ?? 1200)), thenHoldForDuration: x.segura ?? 0)
        case "toca": p(x.de!).tap()
        case "toca2": p(x.de!).doubleTap()
        case "pinca": (x.nome == nil ? app.webViews.firstMatch : app.webViews.firstMatch.descendants(matching: .any)[x.nome!].firstMatch).pinch(withScale: CGFloat(x.escala ?? 2), velocity: CGFloat((x.escala ?? 2) > 1 ? 2 : -2))
        case "foto": try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: "/tmp/fotos/\(c.nome)-\(x.nome ?? "foto").png"))
        case "escreve": if app.keyboards.firstMatch.waitForExistence(timeout: 3) { app.typeText(x.nome ?? "") }
        case "gira": XCUIDevice.shared.orientation = x.nome == "deitado" ? .landscapeLeft : .portrait
        default: XCTFail("passo desconhecido: \(x.faz)")
        }
      }
      Thread.sleep(forTimeInterval: 1.2); app.terminate()
    }
  }
}
