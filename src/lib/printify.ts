export interface PrintifyShippingAddress {
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  country: string;
  region: string;
  address1: string;
  address2?: string;
  city: string;
  zip: string;
}

export interface PrintifyLineItemInput {
  blueprintId: number;
  printProviderId: number;
  variantId: number;
  quantity: number;
  photoSlug: string;
  imageUrl?: string;
}

const PRINTIFY_BASE = "https://api.printify.com/v1";

function getPrintifyConfig() {
  const token = process.env.PRINTIFY_API_TOKEN;
  const shopId = process.env.PRINTIFY_SHOP_ID;
  if (!token || !shopId) {
    throw new Error("Missing PRINTIFY_API_TOKEN or PRINTIFY_SHOP_ID");
  }
  return { token, shopId };
}

export async function createPrintifyOrder(params: {
  externalId: string;
  label: string;
  address: PrintifyShippingAddress;
  lineItems: PrintifyLineItemInput[];
}) {
  const { token, shopId } = getPrintifyConfig();

  const body = {
    external_id: params.externalId,
    label: params.label,
    line_items: params.lineItems.map((item) => ({
      print_provider_id: item.printProviderId,
      blueprint_id: item.blueprintId,
      variant_id: item.variantId,
      quantity: item.quantity,
      ...(item.imageUrl
        ? {
            print_areas: {
              front: item.imageUrl,
            },
          }
        : {}),
    })),
    shipping_method: 1,
    send_shipping_notification: true,
    address_to: params.address,
  };

  const res = await fetch(`${PRINTIFY_BASE}/shops/${shopId}/orders.json`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "OpenHorizonPrints/1.0",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Printify order error (${res.status}): ${text}`);
  }

  return res.json();
}
