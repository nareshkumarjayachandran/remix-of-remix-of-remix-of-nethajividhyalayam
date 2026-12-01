# Celebration Studio social posting setup

The school webhook is saved securely as `CELEBRATION_WEBHOOK_URL`. Never put its value in source code, screenshots, or shared documentation.

## Make.com scenario

1. Use the Custom Webhook whose URL was saved in Lovable Secrets.
2. Add a Router with separate Facebook Pages and Instagram for Business branches.
3. **Facebook branch filter:** `post_to_facebook` equals boolean `true`. Select the official school Page and a photo-post action; map `image_url` to the photo URL and `caption` to the post text.
4. **Instagram branch filter:** `post_to_instagram` equals boolean `true`. Connect the school's eligible professional Instagram account and a photo-post action; map `image_url` to the image URL and `caption` to the caption. Complete any account/Page connection requirements shown by Make.
5. Enable the scenario to run immediately when a webhook arrives. Provider account eligibility, permissions, plan limits, and costs remain subject to Make and Meta.
6. Verify one owner-approved celebration in both the scenario's execution history and the actual selected social profiles.

If Make requires sample fields, enter these field names manually in the webhook data structure rather than sending an unsolicited test post. Alternatively, keep the social-post branches disabled while collecting one approved sample, then enable them.

## Payload

`delivery_id`, `post_id`, `event_title`, `image_url`, `image_mime_type`, `image_expires_in_seconds`, `caption`, `caption_en`, `caption_ta`, `platforms`, `post_to_facebook`, `post_to_instagram`, `language`, `website_url`, `version`.

- Images are square JPEGs (1080 × 1080) for feed photo posts; the studio's PNG download and Story/Landscape export choices are unchanged.
- Image storage is private. The automation receives a signed link valid for 24 hours; retrieve the image promptly. Social networks keep their own posted copies.
- Captions use the selected English, Tamil, or bilingual text. Instagram selection enforces its 2,200-character caption limit.
- No credentials or staff identity are sent in the payload.
- Use `delivery_id` for duplicate protection in Make if a scenario can be replayed. The school service independently claims each website post once and sends no automatic retries.

## Delivery states

- **Accepted by automation:** Make/Zapier returned a successful HTTP response; this is not confirmation of actual Facebook/Instagram publication.
- **Sending / awaiting confirmation:** delivery is in progress, or the service was interrupted before saving its final result.
- **Failed:** automation returned a non-success HTTP status; check the scenario for partial publication.
- **Uncertain:** the request timed out or its final status could not be saved. Check Make and the social profiles before repeating anything.

Website publication is independent: social problems do not remove the website announcement. Hiding or deleting a website announcement does not delete the social posts. There is no scheduling, automatic calendar posting, YouTube publishing, or automatic social deletion in this implementation.

## Verification performed

Eight unit tests passed. Signed-in staff website publishing was read back in the staff list and on the signed-out Homepage and Events page, then removed. Private banner upload/read/delete and invalid-request rejection were checked. Desktop/mobile controls and saved webhook configuration were checked using a real staff session. No live social test was sent; provider account connections, scenario filters and final publication remain to be confirmed by the owner.