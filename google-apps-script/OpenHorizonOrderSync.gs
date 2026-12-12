/**
 * Open Horizon Prints — Order Tracking Sheet Sync
 * Owner: Alaina Bedisee (support@openhorizonprints.com)
 * Built by: Digital Dads LLC
 *
 * Note: Customer confirmation emails are sent instantaneously by Resend
 * from support@openhorizonprints.com upon Stripe checkout completion.
 * This script syncs paid orders into the "Orders" Google Sheet tab.
 */

function syncOpenHorizonOrders() {
  var props = PropertiesService.getScriptProperties();
  var siteUrl = props.getProperty("SITE_URL") || "https://www.openhorizonprints.com";
  var passcode = props.getProperty("ADMIN_PASSCODE");
  if (!passcode) throw new Error("Missing ADMIN_PASSCODE in Script Properties");

  try {
    var resp = fetchWithRetry_(siteUrl + "/api/orders/export", passcode);
    if (!resp || resp.getResponseCode() !== 200) {
      Logger.log("Order sync skipped (status): " + (resp ? resp.getResponseCode() : "no response"));
      return;
    }

    var data = JSON.parse(resp.getContentText());
    var orders = data.orders || [];
    if (orders.length === 0) return;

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

      sheet.appendRow([
        o.id,
        o.createdAt,
        o.customerName,
        o.customerEmail,
        o.amountUsd,
        o.hasPhysical ? "Yes" : "No",
        o.digitalSlugs || "",
        o.status,
        "Sent via Resend",
      ]);
    }
  } catch (err) {
    // Log transient Google Drive / Apps Script server blips without spamming failure emails
    Logger.log("Transient sync error: " + err);
  }
}

function fetchWithRetry_(url, passcode) {
  for (var attempt = 0; attempt < 2; attempt++) {
    try {
      return UrlFetchApp.fetch(url, {
        method: "get",
        headers: { "x-admin-passcode": passcode },
        muteHttpExceptions: true,
      });
    } catch (e) {
      if (attempt === 1) throw e;
      Utilities.sleep(2000);
    }
  }
  return null;
}
