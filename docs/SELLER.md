# Seller features

Read from the web reference (`sunhub3.0`: `my-sunhub/seller-overview`, `trader/(seller-tools)`,
`api/profile`, `views/broker/api`) and re-implemented for mobile. Every seller screen sits behind the
sign-in check and the `seller` role; the server stays authoritative.

## Screens

| Route                           | What it does                                                                                                                                                 |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/account/snapshot`             | Headline numbers of the store (orders, revenue, ...) from the payout snapshot.                                                                               |
| `/account/listings`             | The seller's products, with Activate / Deactivate for each.                                                                                                  |
| `/account/sales`                | Orders the seller has sold.                                                                                                                                  |
| `/account/deals`                | Negotiable (trader) deals the seller listed: search, status, offer count, Activate / Deactivate.                                                             |
| `/account/offers`               | Bids buyers made on the seller's deals; each opens the chat (`/chat/[offerId]?role=seller`).                                                                 |
| `/account/payouts`              | Business profile: business address, then the payout account and the way into Stripe.                                                                         |
| `/account/resellers`            | Fulfillment services ("resellers" on the web): list, add. `/account/resellers/[id]` edits one, removes it, and manages its locations (`id` is `new` to add). |
| `/storefront/[sellerId]`        | The seller's public storefront (cover, about, services, coverage, contact, projects). Public; the owner also sees "Add project".                             |
| `/project/[projectId]`          | One project: photo gallery, service, category, location, description. The owner can edit or remove it.                                                       |
| `/account/projects/[projectId]` | Add (`new`) or edit a storefront project. Text fields only; see "Not built yet".                                                                             |

Buyers who are also sellers see both sets of rows in the account hub.

## Endpoints

| Feature              | Calls                                                                                                                                                                                                                                      |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Sales snapshot       | `GET /client/payout/my-account/snapshot` → `data: { label: number }`                                                                                                                                                                       |
| Payout account       | `GET /client/my-profile/edit` → `data.payout_account { id, business_name, business_type, business_url }`                                                                                                                                   |
| Create payout        | `POST /client/payout/accounts` `{ country: "us", business_name, business_type, business_website, return_url }`                                                                                                                             |
| Stripe link          | `GET /client/payout/my-account/get-onboarding-link?return_url=`                                                                                                                                                                            |
| Product on / off     | `PUT /client/my/items/bulk/change-status` `{ items: [{ uuid }], status: 1 or 0 }`                                                                                                                                                          |
| Trader deals         | Broker `GET listing?page=&search=` (rows: `listing_id`, `title`, `seller_price`, `status`, `offers[]`)                                                                                                                                     |
| Deal on / off        | Broker `PUT listing/update-status` `{ listing_id: [id], status: "Active" or "Inactive" }`                                                                                                                                                  |
| Offers + chat        | Same broker calls as the buyer side with `role=seller`; own messages are `msg_from: "Seller"`                                                                                                                                              |
| Business address     | `GET /client/my-profile/addresses` (newest row is the business address); `POST` it, or `PUT /client/my-profile/addresses/:id`, with `{ address1, city, state, zip, country: "US" }`                                                        |
| Fulfillment services | `POST /client/resellers/search`; `GET /client/resellers/:id?with=["locations"]`; `POST /client/resellers` and `PUT /client/resellers/:id` with `{ contact_firstname, contact_email, company_name }`; `DELETE /client/resellers/:id/delete` |
| Service locations    | `POST /client/locations`, `PUT /client/locations/:id` with `{ name, address, unit: 0, city, state, zip, country: "US", is_active: 1, reseller_id }`; `DELETE /client/locations/:id/delete`                                                 |
| Storefront (public)  | `GET /client/store/front/list?where=[["user_id",ID],["is_enable",1]]&fields=...&with=...` (services, coverage and image rows are `{ name }` / `{ path }`)                                                                                  |
| Projects             | `GET /client/work/history/list?where=["user_id"\|"id", ID]&fields=...&with=["images"]`; `POST .../create`, `.../update` (adds `id`), `.../delete` (`{ id }`) with `{ title, service_type, category, location, description }`               |

## Behaviour notes

- **Stripe links are validated.** Only an `https` URL on `stripe.com` or a subdomain is ever opened, so a
  bad response cannot send a seller to another site. Onboarding returns to the Sunhub web page, which
  Stripe needs as a public https URL.
- **Payout setup** needs a business address: the screen saves it first and blocks "Continue to Stripe"
  until one exists (the web does the same two steps).
- **Storefront reads are public.** They send no token, and a rejected request never signs anyone out.
  Every id in a storefront URL must be numeric before it is used in a query.
- **Fulfillment services and projects** share one request helper (`services/api/authed-sender.ts`):
  no session asks the user to sign in, `401` stays a `401` so the app signs out, other `4xx` show the
  server's first message.
- **Chat** reuses the buyer chat (polling every 5 seconds); messages are labelled from the reader's side.
- **Cached per-user data** is cleared on sign-out.

## Not built yet

Deliberately out of scope (large forms): creating and editing products or deals (photos, dynamic
category fields, locations, bulk edit), duplicate deal and inventory.

Not built yet:

- **Project photos.** The project form has no photo upload (it needs an image picker and a multipart
  upload to `/client/my/items/file` with `owner_type=seller_detail_work_history`). Photos added on the
  website show in the app.
- **Storefront editing** (logo, cover, about, services, coverage) and the storefront directory
  (`/storefront-listing`).

Nothing here was run against a signed-in seller session; the response shapes come from the web code.
