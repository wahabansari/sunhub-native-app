# Buyer features

Read from the web reference (`sunhub3.0`) and re-implemented for mobile. Screens that need an
account are guarded by the sign-in check and the buyer role; the server stays authoritative.

## Screens

| Route               | What it does                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------- |
| `/brands`           | All brands with logos and search; a tap opens the shop filtered to it.                            |
| `/order-status`     | Public order lookup by order number: item statuses and a carrier tracking link. Works for guests. |
| `/account/wishlist` | Saved products, add to cart, remove. The heart on a product page toggles it.                      |
| `/account/trader`   | Bids on negotiable deals and deals that became purchases.                                         |
| `/chat/[offerId]`   | The buyer's conversation with Sunhub about a deal.                                                |
| Product page        | Reviews list, average rating, write or edit your review.                                          |

"Chat now" and "Make an offer" on deal cards, deal pages and the home Spotlight start the same chat.

## Endpoints

| Feature          | Calls                                                                                                                                                                     |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Brands           | `POST /client/brands/search` `{ fields: id, name, status, logo }`                                                                                                         |
| Order status     | `POST /client/orders/status` `{ order_number, with: order_items.item.brand/images }` (no token)                                                                           |
| Wishlist         | `POST /client/wishlist/search`, `POST /client/wishlist` `{ item_uuid, owner_id: seller id }`, `POST /client/wishlist/:uuid/delete`                                        |
| Bids / purchases | Broker `GET listing/user-deals?role=buyer&status=bids` and `status=contract`                                                                                              |
| Start a chat     | Broker `POST listing/inquiry/:listingId` returns `offer_id`; an "already bid" reply opens the existing chat                                                               |
| Chat messages    | Broker `GET offer/get_offer/:offerId?limit=20&page=N` (`data.chatBox[]`), `PUT offer/send-msg/:offerId` `{ to: "Sunhub", msg }`, `PUT offer/msg-read/:offerId` `{ date }` |
| Reviews          | `POST /client/items/:uuid/reviews/list`, `…/my-list`; `POST …/reviews` and `PUT …/reviews/:id` with `{ rate, comment }`                                                   |

The broker API reports failures as `success: false` with a message, sometimes with HTTP 200; the
trader service turns those into normal errors.

## Behaviour notes

- **Chat updates by polling** every 5 seconds while the chat screen is open and focused, instead of
  the web app's Socket.IO connection. The broker also serves Socket.IO at its host root, so a socket
  can replace polling later. Sent messages appear immediately (dimmed) and are replaced by the
  server's copy.
- **Not ported:** the web chat's offer/bid editing, quotes, contracts, PDFs, attachments, typing
  indicators and the guest floating chat. Offer and quote messages show as one-line updates.
- **Tracking links** are accepted only as `http(s)` URLs.
- **Cached per-user data** (wishlist, bids, chats, reviews) is cleared on sign-out.

## Not verified live

Brands and the public order-status error path were checked against QAS. Everything behind a sign-in
(wishlist, bids, chat, writing reviews) follows the web code but could not be exercised without a
QAS account, so check it with one before release. Remaining buyer pages: custom orders, saved
stores, order detail beyond tracking.
