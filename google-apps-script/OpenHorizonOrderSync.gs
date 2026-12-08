/**
 * Open Horizon Prints — Order Tracking & Automated Customer Email Sync
 * Owner: Alaina Bedisee (support@openhorizonprints.com)
 * Built by: Digital Dads LLC
 *
 * Setup:
 * 1. Create a Google Sheet with a tab named "Orders".
 * 2. Open Extensions -> Apps Script, paste this file, and save.
 * 3. Set Script Properties (Project Settings -> Script Properties):
 *    - SITE_URL: https://openhorizonprints.com
 *    - ADMIN_PASSCODE: (same ADMIN_PASSCODE from Vercel / .env.local)
 * 4. Add a Time-driven trigger to run `syncOpenHorizonOrders` every 10 minutes.
 */

function syncOpenHorizonOrders() {
  var props = PropertiesService.getScriptProperties();
  var siteUrl = props.getProperty("SITE_URL") || "https://openhorizonprints.com";
  var passcode = props.getProperty("ADMIN_PASSCODE");
  if (!passcode) throw new Error("Missing ADMIN_PASSCODE in Script Properties");

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Orders") || ss.insertSheet("Orders");

  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "Order ID",
      "Date",
      "Customer Name",
      "Customer Email",
      "Amount (USD)",
      "Has Physical",
      "Digital Items",
      "Status",
      "Email Sent",
    ]);
    sheet.getRange(1, 1, 1, 9).setFontWeight("bold");
  }

  var resp = UrlFetchApp.fetch(siteUrl + "/api/orders/export", {
    method: "get",
    headers: { "x-admin-passcode": passcode },
    muteHttpExceptions: true,
  });

  if (resp.getResponseCode() !== 200) {
    Logger.log("Order sync failed: " + resp.getContentText());
    return;
  }

  var data = JSON.parse(resp.getContentText());
  var orders = data.orders || [];

  var existingIds = {};
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    var vals = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < vals.length; i++) {
      existingIds[vals[i][0]] = true;
    }
  }

  for (var j = 0; j < orders.length; j++) {
    var o = orders[j];
    if (existingIds[o.id]) continue;

    var emailSent = "No";
    if (o.customerEmail) {
      sendCustomerOrderEmail(o, siteUrl);
      emailSent = "Sent " + new Date().toISOString();
    }

    sheet.appendRow([
      o.id,
      o.createdAt,
      o.customerName,
      o.customerEmail,
      o.amountUsd,
      o.hasPhysical ? "Yes" : "No",
      o.digitalSlugs || "",
      o.status,
      emailSent,
    ]);
  }
}

function sendCustomerOrderEmail(order, siteUrl) {
  var subject = "Open Horizon Prints: Order Confirmed (" + order.shortId + ")";
  var body =
    "Hi " +
    (order.customerName || "there") +
    ",\n\n" +
    "Thank you for your order with Open Horizon Prints!\n\n" +
    "Order Reference: " +
    order.shortId +
    "\n" +
    "Total Paid: $" +
    order.amountUsd +
    " USD\n\n" +
    (order.hasPhysical
      ? "Your physical item(s) are queued for US production. You will receive tracking as soon as your package ships.\n\n"
      : "") +
    (order.digitalSlugs
      ? "Your 300-DPI digital downloads are ready on your confirmation page:\n" +
        siteUrl +
        "/success?session_id=" +
        order.id +
        "\n\n"
      : "") +
    "Questions? Reply directly to this email (support@openhorizonprints.com).\n\n" +
    "Warmly,\n" +
    "Alaina Bedisee\n" +
    "Open Horizon Prints\n" +
    siteUrl;

  MailApp.sendEmail({
    to: order.customerEmail,
    replyTo: "support@openhorizonprints.com",
    subject: subject,
    body: body,
  });
}
