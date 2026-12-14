# Discovery, request and content pages

Pages outside shopping and the account. Entry point: the **Explore & help** hub (`/info`).

| Route                    | Screen                   | Endpoint                                                        | Sign-in |
| ------------------------ | ------------------------ | --------------------------------------------------------------- | ------- |
| `/stores`                | Storefront directory     | `POST /client/store/front/listing`                              | No      |
| `/account/saved-stores`  | Saved stores             | `POST /client/store/front/favourite/list`                       | Yes     |
| (heart button)           | Save or remove           | `POST /client/store/front/favourite`                            | Yes     |
| `/deals/exclusive`       | Exclusive deals          | broker `GET /listing/exclusive`                                 | No      |
| `/videos`                | Video library            | `POST /client/videos/search`, `/client/video/categories/search` | No      |
| `/calculator`            | Panel price calculator   | none (local arithmetic)                                         | No      |
| `/account/reviews`       | My reviews               | purchase history + item review endpoints                        | Buyer   |
| `/request/custom-order`  | Custom order request     | `POST /client/custom/order/create`                              | No      |
| `/request/custom-orders` | Public custom order list | `POST /client/custom/order/list`                                | No      |
| `/request/rv-quote`      | RV solar survey          | `POST /client/rv/surveys`                                       | No      |
| `/request/advertise`     | Advertising lead         | `POST /client/ad-marketing-offering`                            | No      |
| `/info/[slug]`           | Company and legal text   | bundled JSON                                                    | No      |

## Contract notes

- Exclusive deal rows have both `id` and `listing_id`. The listing endpoint only accepts
  `listing_id`.
- Exclusive deal prices are only returned with a session token; guests see "Price on request".
- Store service filter values are the names in `constants/project-services.ts`.
- The custom order list asks only for title, status, city, state, date and products. It must not
  request names, emails, phones or street addresses.
- The read endpoints were checked against QAS. The write endpoints (save store, review, custom
  order, RV survey, advertising) mirror the web code and have not been sent live.

## Content pages

`src/content/pages/*.json` holds `{ title, blocks: [{ type: 'h' | 'p' | 'li', text }] }`, taken from
the web pages. The website of the QAS environment is behind an access gate, so the text ships with
the app. **When the legal text changes on the web, these files must be updated too.**

## Not built

Admin panel, chat (planned last), the large seller forms (out of scope), and the website's SEO
marketing pages (industries, solutions, company, sales portal, solar trader platform). The home
notification button has no matching API yet and still shows "coming soon".
