import {
  EscPosPrinter,
  BluetoothPrinter,
} from "@fedejm/capacitor-esc-pos-printer";

export async function testMptPrinter() {
  try {
    console.log("🔵 Starting Bluetooth printer test...");

    // 1. Ask Android to enable Bluetooth
    const bluetooth = await EscPosPrinter.requestBluetoothEnable();

    console.log("Bluetooth enabled:", bluetooth);

    // 2. Get already paired Bluetooth devices
    const result = await EscPosPrinter.getBluetoothPrinterDevices();

    console.log("📱 Bluetooth devices:", result.devices);

    if (!result.devices || result.devices.length === 0) {
      console.error("❌ No paired Bluetooth devices found.");
      alert("No paired Bluetooth printers found.");
      return;
    }

    // Show all devices in console
    result.devices.forEach((device) => {
      console.log(
        `Device: ${device.name} | Address: ${device.address}`
      );
    });

    // 3. Find MPT-II
    const printerDevice = result.devices.find(
      (device) =>
        device.name?.toLowerCase().includes("mpt") ||
        device.name?.toLowerCase().includes("sc588")
    );

    if (!printerDevice) {
      console.error("❌ MPT-II printer not found.");
      alert(
        "MPT-II was not found.\n\nPlease make sure the printer is paired with your phone."
      );
      return;
    }

    console.log("✅ MPT-II found:", printerDevice);

    // 4. Create printer
    const printer = new BluetoothPrinter(printerDevice.address);

    // 5. Link printer
    await printer.link();

    console.log("🔗 Printer linked");

    // 6. Connect
    await printer.connect();

    console.log("✅ Printer connected!");

    // 7. Initialize printer
    await printer.send([
      0x1b,
      0x40,
    ]);

    // 8. Send test text
    const testText =
      "\n" +
      "************************\n" +
      "     MPT-II TEST\n" +
      "************************\n" +
      "\n" +
      "Bluetooth printing works!\n" +
      "\n" +
      "Restaurant App\n" +
      "\n" +
      "************************\n" +
      "\n\n";

    const bytes = Array.from(
      new TextEncoder().encode(testText)
    );

    await printer.send(bytes);

    console.log("🖨️ TEST PRINT SENT!");

    alert("✅ Test print sent to MPT-II!");

    // 9. Disconnect
    await printer.disconnect();

    console.log("🔌 Printer disconnected");

    // 10. Dispose
    await printer.dispose();

    console.log("✅ Printer test completed.");
  } catch (error) {
    console.error("❌ Printer test failed:", error);

    alert(
      "Printer test failed.\n\nCheck Chrome Console for details."
    );
  }
}