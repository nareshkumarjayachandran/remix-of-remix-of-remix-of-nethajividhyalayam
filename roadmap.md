# Studio Tamil Panchangam festivals
- [x] Reuse the calendar's complete dated Tamil list under Lunar & Tamil Festivals, with references, verification labels and graphic banner selection.
- [x] All 61 release tests pass; signed-in desktop/phone checks confirm exact banner dates, references, two 2028 occurrences and no stale 2027 date. Deploy assistant guidance and save automatic release.

# Video gallery playback and previews
- [x] Prevent video/player controls and floating website tools from overlapping; browser verified at 1093×585, 648×585, 390×844 and 1280×1800.
- [x] Generate and save MP4 thumbnails automatically; real staff upload, saved thumbnail, manager card and public playback verified; temporary video removed.

# Public gallery upload visibility
- [x] Connect staff uploads to both public galleries without changing their original appearance; 26 tests pass. Browser checks confirm the owner's real photo, Events filtering, zoom, phone display and existing MP4 playback; uploaded-video integration is covered by mocked tests.

# Year-aware festival presets
- [x] Add traditional festival presets and year selection with sourced Gregorian dates for 2026–2028 (official Tamil Nadu notifications for 2026–2027).
- [x] Share dated festivals with calendar and automation; prevent stale dates, label moon-sighting dependence, and keep unconfirmed years unscheduled.
- [x] Test year changes, captions and desktop/mobile selection; 315 tests pass and deployed read-only festival previews pass without posting.
- [ ] Add official 2028 Eid and future year dates when regional notifications are published/verified; no perpetual external date-sync service is configured.

# Celebration calendar completeness
- [x] Audit official observances across all months and expand the shared calendar to 366 entries without duplicates or guessed lunar festival dates; cover all UN days/weeks, annual weekday rules, and 11 additional government-confirmed Indian days.
- [x] Verify multiple occasions per date, individual draft selection, year-changing dates and signed-in automation previews; 282 tests pass, mobile fits, and the updated automation function is deployed without sending posts.

# YouTube banner revision
- [x] Re-compose the standalone banner with a premium bold font, a significantly larger colourful school name, and no Active Child slogan; original logo preserved and full/mobile-safe previews verified.

# Approved SEO corrections
# Celebration video publishing
- [x] Add isolated staff video upload/publication and a logo/title-branded player on Home and Events; verified sample upload, visitor playback, hiding/removal, mobile fit, and intact photo canvas.
- [x] Add separate Facebook/Instagram video delivery with per-platform status and duplicate protection; authenticated status confirmed both configured.
- [x] Add automatic YouTube upload controls, channel authorisation, explicit audience/privacy selection, bounded upload chunks, and duplicate protection; verified school channel connection.
- [ ] Confirm real Facebook, Instagram, and YouTube video uploads after the owner chooses a finished branded MP4, its audience/privacy, and initiates each destination; no social test upload was sent.
# Celebration video preview
- [x] Add optional video fields with image defaults, without changing existing photo publishing.
- [x] Add isolated MP4 selection and playback with 50 MB / 90-second validation; verify tab switching, replacement, removal, and mobile playback.
# Homepage desktop visibility and colour
- [x] Separate shortcut cards from announcement text and add themed 3D-style colour plates; verify desktop and mobile.
- [x] Keep homepage navigation visible while scrolling and reserve room beside announcements/shortcuts for floating social/date badges.
# Celebration poster appearance
- [x] Preserve original photo colours, circular school emblem, and neutral Home/Events presentation.
- [x] Save the Studio poster for website-only publishing and replace the existing anniversary artwork with the supplied poster.
- [x] Verify real published images on desktop/mobile without sending social posts.
# Daily celebration automation
- [x] Add India-time date picks, a curated national/international calendar, and daily school-life fallback without invented anniversaries.
- [x] Add staff-only 9 AM On/Off controls, categories, channel selection, previews, and delivery history.
- [x] Deploy a once-daily bounded, duplicate-safe artwork and publishing job; verify authenticated publishing and scheduling.
# Celebration social auto-posting
- [x] Add private banner storage, staff-only webhook dispatch, and Facebook/Instagram selection with delivery tracking.
- [x] Verify signed-in website publishing, banner upload/read/delete, rejected invalid requests, and mobile controls; remove the temporary announcement.
- [ ] Confirm actual Facebook/Instagram publication when the owner enables the direct Meta broadcast; today’s verified run was website-only, with automation left OFF.

# Official social profiles
- [x] Mark Facebook and YouTube as pending in website links and exclude unconfirmed destinations from search schema.
- [x] Activate the confirmed Facebook page URL in website links and search schema.
- [x] Activate the confirmed YouTube channel URL in website links and search schema.

- [x] Correct school identity, heading hierarchy and image descriptions.
- [x] Add self-referencing page titles, descriptions, canonical and social URLs; test public pages and blogs, including generated Hostinger HTML heads.
- [x] Keep the user-confirmed Hostinger address primary and synchronize the static sitemap; the two scanner address-mismatch findings remain unchanged because switching domains conflicts with the user's choice.

# Photo updates
- [x] Save the 24 currently referenced pictures under `public/photos/` with heading-based names.
- [x] Link Facilities, Academics, Events, and Our Story to the local pictures.
- [x] Verify the photos display on desktop and mobile; the two already-hidden academic sections retain local links.

# Complete photo backup
- [x] Preserve all 101 current image filenames and paths in a downloadable backup, including logos and video thumbnails.
- [x] Record image checksums and website references; verify all 97 public image links and photos on Home, Gallery, Blog, and Facilities. Correct the Career Guidance slide's mismatched extension.
# Mobile menu visibility

- [x] Keep the open phone menu panel and its close button visible while scrolling up or down.
# Phone numbers and mail id
- [x] Show +91 6380967675 everywhere; each phone number dials its own number.
- [x] Keep the mail id in the top bar on PC (1024px+) only; footer and Contact page always show it.

# Current calendar and Tamil panchangam
- [x] Correct Chennai/IST dates, Tamil year/month/day and daily astronomical timings, including the floating date badge.
- [x] Show the current calendar month and verify daily updates with tests and the page.
- [x] Display the current Kaliyugam year beside today's date on both calendar tabs.

# Admission email corrections
- [x] Use Indian submission time, leave FORM NO blank, and display the original logo without a dark background and white phone links in both email copies.
- [x] Test the corrected email output and deploy the email function (timestamp tests and rendered header verified; no actual email sent).

# Automatic Hostinger deployment
- [x] Synchronize the npm lockfile, validate a clean installation, and update GitHub actions to their Node 24 runtime versions with Node 22 for the website (isolated npm ci passed).
- [x] Update the existing deployment workflow for automatic main-branch updates, manual retries, secure uploads, and missing-setting checks.
- [x] Document GitHub settings and the hosting directory selection.
- [ ] Verify a live deployment after the owner adds the required GitHub secrets and confirms the FTP destination; external credentials and GitHub Actions access are not available here.

# Kindle Reader compact controls
- [x] Collapse starter titles into an icon-labelled menu while keeping the rabbit story open by default.
- [x] Align book style/translation and paper/reading controls at opposite edges; verify selection and small-screen fit.

# Library security blockers
- [x] Keep uploader identities private while preserving the public library catalog.
- [x] Restrict direct file access and allow visitor downloads only for published library items.
- [x] Verify staff uploads, visitor reading, and rejected unauthorized access; recheck both findings.

# Worksheet library publishing
- [x] Add direct staff publishing of the current edited worksheet and a Worksheet Maker shortcut in Kindle Admin without changing existing controls.
- [x] Test permissions, document contents, and staff-to-visitor publishing; remove the temporary worksheet after verification.

# Kindle paragraph highlighting
- [x] Replace title offsets with exact speech-to-paragraph mapping across languages, spreads, and Full Book reading.
- [x] Verify paragraph start/end synchronization with 63 tests and browser checks in English, Tamil, Hindi, Original spreads, Full Book, and tablet view using controlled speech events.

# Swarnaprashan FAQs and invitation
- [x] Expand the current article to 10 FAQs and replace the contact button with an engaging programme invitation.
- [x] Keep Tamil/Hindi reading versions aligned and verify the FAQs and contact link on desktop and compact screens.

# Active Child – Active Bharat wording
- [x] Add the source attribution and invitation to the Swarnaprashan article, align its reading translations, and mention the movement in Nursery’s Shishuvatika section.
- [x] Verify the article and Nursery wording on compact and desktop screens.

# Date labels and artwork choices
- [x] Add shared calendar label parsing and rendering to manual and automated posters, with independent editing controls.
- [x] Add artwork-source choices with Upload Campus Photo as default and no automatic AI calls; verified desktop/mobile choices, date labels, move/resize, undo/redo, reset, PNG export and unattended rendering; 335 tests pass.

# Highlighted artwork defaults and automatic generation
- [x] Finish highlighted artwork buttons and account-saved default; verified signed-in saving, reset and reopening.
- [x] Generate once on entering AI mode or opening the AI default, with clear credit notice and no edit-triggered calls or automatic failure retries.
- [x] Verify desktop/mobile controls and actual generation; further repeated-generation checks intercepted to avoid unnecessary paid images.

# AI artwork Auto switch
- [x] Add a compact Auto On/Off control inside the AI artwork choice, keeping manual generation available.
- [x] Test automatic/manual generation safeguards (10 tests) and verify desktop/mobile controls without paid AI requests.

# Clean dual-size Studio titles
- [x] Split single-box names and occasions without visible separators in both Studio canvas layouts; 25 tests pass, with browser-verified scaling, shared movement, three formats, PNG export and mobile photo mode. No AI request or social post sent.

# Reference-inspired Editorial Magazine styles
- [x] Inspect seven reference posters; retain only their composition, not reference branding or claims.
- [x] Add selectable editorial structures, optional HAPPY flourishes, poetic subtitles and structure-specific text-free AI prompts.
- [x] Verify all ten render paths, three-line poetic text, date stamps, values ribbon, PNG download and compact-screen controls without paid generation or social posts.

# Animated occasion reels
- [x] Verify edge-to-edge photo rendering, real MP4 export, and snug uploaded/generated video playback on desktop, mobile and full-screen; five reel tests pass, without social posts.
- [x] Add four animated label previews and a separate photo-to-reel creator with camera motion, school branding, and browser-supported MP4/WebM export.
- [x] Verify real H.264 1080×1920 export/download, MP4 handoff, WebM fallback and blocked publishing, cancellation, multiple photos, uploaded-video labels and mobile controls; 15 tests pass and no social posts sent.

# Natural video viewing and social formats
- [x] Preserve natural proportions and scale overlays to visible video on PC, tablet, phone and fullscreen; verified with uploaded landscape playback and fullscreen entry/exit.
- [x] Add vertical, landscape and square photo-reel exports with transparent poster-style contacts; photo poster tools unchanged.
- [x] Verify three actual H.264 MP4 downloads (1080×1920, 1920×1080, 1080×1080), transparent contacts above controls, and multi-device playback; no social post sent.

# Homepage latest announcements
- [x] Show the latest homepage-enabled poster left and video right using independent newest-per-media selections; verified live PC/tablet/phone layouts, video playback and Events link, with three passing selection tests.

# Selected-date school calendar
- [x] Connect date/month/year selection, provisional school schedule details and sunrise Chennai Panchangam; preserve tab locking and selected dates across reloads.
- [x] Verify future dates, holiday ranges, leap days, Today reset and desktop/tablet/phone views across timezones; 20 focused tests pass.
- [ ] Replace provisional recurring school schedules with the school's confirmed year-specific timetable when supplied; future official holiday notifications remain subject to confirmation.

# Content-specific blog invitations
- [x] Remove the Vatsalyam Kindle link and verify parenting/Hindi coaching callouts on desktop and phone; all four browser checks passed, including Contact navigation.

# Selectable daily broadcast time
- [x] Add midnight default, hour dropdown, persisted staff settings and matching scheduler checks.
- [x] Verify timing rules, saving the dropdown, and deployed status without sending social posts.

# Unattended Studio-style posters
- [x] Match unattended poster branding, title flow, subtitle and contacts to Studio without modifying broadcasting.
- [x] Verify four actual graphic/photo renders, Studio loading and 331 title/calendar/timing tests; deployed and checked read-only status without sending posts.

# Photo opening and selectable video cuts
- [x] Add long-source selection, start/end controls and duration presets with a 90-second finished-video limit.
- [x] Combine the selected photo animation before the chosen event segment, preserving sound and existing staff publishing.
- [x] Verify 26 timing/video tests and a real five-minute source cut into an eight-second combined H.264 MP4; cancellation, replacement and phone controls passed without social posting.

# Connected professional event video workflow
- [x] Add visible bulk reel photos with multiple/folder selection, navigation and individual removal.
- [x] Connect optional opening, source, trimming, baking, finished preview and website publishing in numbered steps.
- [x] Verify actual eight-second combined H.264 MP4, cancellation/re-edit, mobile layout and signed-in publishing handoff with intercepted uploads (no public test post).

# Smooth reels and adjustable timings
- [x] Reduce repeated rendering during preview and MP4 recording; offer recommended Smooth HD and retain Full HD.
- [x] Set photo animation to five seconds by default with a one-second minimum, and link event-title duration across preview and baking.
- [x] Exercise generated and combined MP4 playback, timing controls, cancellation, re-edit and phone layout; 22 focused tests pass. Browser measurement improved frame gaps from 0.46s to about 0.10s; combined playback dropped no frames, photo playback intermittently dropped one. Zero-drop performance is not guaranteed.

# Optional reel background music
- [x] Add three original instrumental loops, custom audio upload, preview/stop and 0–100% blend controls, preserving original audio by default.
- [x] Connect audio to photo-only and combined MP4 baking; 32 focused tests pass. Real H.264 MP4 sound measurements confirm voice-only at 0%, both at 25%, music-only at 100% and music during the photo opening; preview/stop, cancellation, replacement, re-edit and phone fit pass. Nothing published.

# Free online instrumental selection
- [x] Preserve five CC0/public-domain FreePD instrumental recordings as hosted assets; add source/licence details to Music Selection without changing original-audio defaults.
- [x] Verify all five actual track previews, stopping, selection changes, photo/combined MP4 audio exports, download failure recovery and phone fit; nothing published. Unit coverage includes cancellation and decoding.

# Clickable Studio prerequisite guidance
- [x] Replace silent prerequisite locks with messages and relevant-field focus in reel creation, trimming, audio preview, publishing and daily controls.
- [x] Verify click messages, field focus, corrected recording start and cancellation in desktop/phone Studio; 41 focused tests pass, including daily controls and duplicate-delivery guards. No publication sent.

# Website-wide action guidance
- [x] Audit prerequisite actions and add shared form feedback and field focus without changing protected operations.
- [x] Verify public forms, learning tools, reader boundaries, and Studio compatibility on desktop and phone; 30 focused tests pass. Browser checks cover Contact, Career, admissions, worksheet/question-paper requirements, staff sign-in requirements, Kindle boundary, Studio undo, chat and phone guidance. No records, emails, payments or publications sent; signed-in FeeDesk editing and real library uploads were not exercised.

# Protected parents photo gallery
- [x] Add private event albums, server-verified passcodes and protected original/thumbnail downloads.
- [x] Add staff folder uploads and external full-album links with a clear parent viewer.
- [x] Verify access denial, real folder uploads, zoom, byte-identical original download, deletion, passcode revocation and desktop/phone behaviour; temporary test albums removed. External provider downloads and 5 GB+ batch transfer were not exercised.

# Gallery management improvements
- [x] Add passcode visibility, early folder selection and combined save/upload for parent albums.
- [x] Add vibrant view selectors and staff-managed public photo/video galleries with matching All, Campus, Events, Sports and Academics filters; existing Memories photos remain under Events.
- [x] Verify staff restrictions, real photo/video uploads and removals, parent privacy and desktop/phone controls; 33 tests pass.

- [ ] Owner removal: one temporary video labelled “Temporary gallery verification videos” remains from an interrupted playback check. The upload ID was not persisted, so automated cleanup was not attempted; remove only this test video through Video Gallery Manager. Later test uploads were removed by their captured IDs.

# Linked gallery videos and storage usage
- [x] Add staff-only YouTube/direct MP4 links without storing media files.
- [x] Show verified Cloud and gallery storage usage; total allowance is not exposed, so remaining space is labelled unavailable.
- [x] Verify real staff link saving, public embed display, temporary entry removal, anonymous usage denial and preserved MP4 upload tests. YouTube provider playback itself is not verified.

# Compact storage usage card
- [x] Collapse the Cloud Storage Usage panel into one hard-drive row: icon, total stored, thin gallery bar, one small detail line.
- [x] Measure the card at 98 px desktop / 152 px phone and confirm neat alignment with 35 gallery tests passing.

# External gallery photo links
- [x] Add staff photo-link mode, image preview and public-gallery integration without changing uploads or gallery appearance.
- [x] Check validation, real staff saving/removal, public zoom and phone layout; 53 tests pass. External school-hosted photo verified; Drive conversion is tested but real Drive provider display is not verified.

# Curated realistic backgrounds
- [x] Verify eight free-use photographs and preserve hosted full-size images/thumbnails with source and licence details.
- [x] Add one-tap library selection without AI calls; 13 focused tests pass. Browser checks cover all eight photos, real PNG export, atomic undo/redo, failed-load recovery and phone/tablet/PC layout; no social posts sent.

# Live occasion photo selector
- [x] Match calendar picks and presets to appropriate curated photos without AI calls.
- [x] Cancel obsolete photo requests on new selections, edits and Undo/Redo; browser verified manual cancellation, failure recovery and atomic Undo/Redo.
- [x] 23 focused tests pass; browser verified real PNG export and automatic selection at 390, 806 and 1280px; no AI generation or publication sent.

# Studio photo panel removal
- [x] Remove the Realistic Online Photos panel while preserving occasion auto-matching; signed-in Studio check and 22 artwork/library tests pass.

# Remove stock-photo auto-selector
- [x] Remove automatic occasion photos, selector text and unused stock-photo library; 47 tests pass and signed-in PC/tablet/phone checks confirm graphic picks and Undo/Redo without stock or AI requests.

# Custom event title delay
- [x] Add delay seconds dropdown and vibrant active timing buttons across preview and exports.
- [x] Verify timing rules and phone/tablet/PC controls; 19 timing tests and signed-in selection checks pass. No new MP4 was exported.

# Multilingual media translator
- [x] Add temporary camera photo/video capture and Live voice inside Voice notes; browser-verified actual photo/video recording with simulated camera, explicit AI handoff with controlled responses, cancellation/released tracks and compact layouts; live speech checked with controlled recognition. Physical camera/microphone/earphone behavior still needs the owner's device test.
- [x] Expand compact language selectors and retain live interpreter/conversation modes.
- [x] Add temporary voice-note, photo and video-speech translation with uploads/direct links.
- [x] Check language rules/media handling and deploy functions; real photo OCR/French and voice ASR/Hindi pass, actual MP4 extraction and direct links checked with controlled responses; phone/desktop fit verified. Physical microphone/earphone playback and third-party link access require the owner’s device test.
- [x] Unified media input headers with four Voice notes choices; 27 tests passed, plus desktop/tablet/phone input switching, camera cancellation locks and Live voice browser checks.
- [x] Voice notes choices reordered to Live voice, Record voice note, Upload, URL; 28 tests and desktop/tablet/phone checks pass.

# Translator controls and pronunciation
- [x] Use exact input names and vibrant selected colours across translator; desktop/tablet/phone selection and contrast checked.
- [x] Add download, playback speed and delete menus to temporary media, plus individual transcript deletion; real browser media downloads/speed/deletion and recorded-note tests pass.
- [x] Add small grey pronunciation for all non-English translations; function deployed, real Hindi pronunciation passes, Tamil display and deletion browser-checked with controlled responses; 38 translator tests pass.

# Free-only translator
- [x] Block all paid translator AI paths, preserve local captions/phrasebook and explain unavailable media translation; deployed endpoints both return 403 without inference.
- [x] Remove separate voice-note menu, retain direct deletion and native playback controls; 37 tests pass and browser checks at 1280, 798 and 390px confirm no paid requests.

# Custom voice-note transcription
- [x] Add cancellable on-device Whisper and explicit Transcribe button for recorded/uploaded/direct-link voice notes.
- [x] Add Groq option with protected access and explicit audio-sharing consent.
- [x] Owner confirmed Groq Free plan only; enabled its server confirmation setting, preserving staff access, explicit sharing consent, on-device default and Google speech OFF.
- [x] Keep Google Speech-to-Text visibly OFF; owner confirmed no Google speech billing.
- [x] 39 tests pass; real WAV on-device transcription, no cloud calls, cancellation, deletion and desktop/tablet/phone fit pass. Deployed Groq guard rejects unconfirmed Free plan with 403.

# Automatic voice-note transcription
- [x] Default to Groq → on-device sequential transcription, preserving consent, cancellation and Google OFF.
- [x] 22 focused tests pass, including cloud timeout/fallback; browser checks verify default selection, private/no-session fallback with controlled local recognition, consent and desktop/tablet/phone fit. Actual Groq service audio and physical microphone accuracy were not tested.

# Translator Google/device speech options
- [x] Add all matching browser voices, prefer Google and preserve Sanskrit without wrong-language fallback or paid Cloud TTS.
- [x] 13 tests pass; browser checks verify delayed voice loading, selected-voice playback, Sanskrit availability and current 577×476 layout using simulated device voices. Physical phone audio and actual Sanskrit voice availability need a device check.

# Android Sanskrit playback
- [x] Recognize Sanskrit locale aliases, wait for delayed voices and provide clear text-only guidance.
- [x] Ten voice tests pass; browser checks cover missing/late Sanskrit voices, cancellation, direct testing and phone/desktop controls with simulated engines. Actual Android audio requires a device check.

# Sanskrit pronunciation
- [x] Add offline Devanagari pronunciation under Sanskrit translations without changing native text or voice safeguards.
- [x] 40 pronunciation/voice/capture tests pass; browser checks verify English-to-Sanskrit captions with controlled recognition and translation, small grey pronunciation, unavailable audio without English substitution, phone fit and deletion. Actual phone microphone/audio still requires a device check.

# Regional pronunciation guides
- [x] Add offline Hindi, Marathi, Nepali, Telugu, Kannada and Malayalam English-letter guides, preserving Sanskrit and Tamil.
- [x] 58 focused tests pass; six-language live transcript/deletion checks and phone layout pass with controlled recognition and translation. Guides are approximate; physical microphone/audio and translation accuracy were not tested.

# Clean caption pronunciation
- [x] Remove language and pronunciation prefixes; add offline Tamil-letter reading below supported non-Tamil pronunciation guides.
- [x] 29 focused tests pass; six-language browser checks verify heading-free captions, Tamil-letter reading, deletion and phone fit. Physical phone audio is unchanged and was not tested.

# Optional Sanskrit speech fallback
- [x] Add Off, Tamil phonetics and Hindi reading choices; preserve native Sanskrit priority, captions and free device speech.
- [x] 49 focused tests pass; simulated browser voices verify both fallback texts/engines, native Sanskrit priority, Off/missing-voice behavior and phone fit. Physical Realme audio remains untested.

# Automatic Sanskrit speech fallback
- [x] Default missing native Sanskrit to Hindi Devanagari reading; retain Tamil and explicit mute overrides.
- [x] 52 focused tests and simulated browser checks pass for default Hindi playback, native priority, mute, missing Hindi guidance and phone fit. Physical Realme audio remains untested.

# Smart script voice fallback
- [x] Extend native-first Hindi/Tamil script fallback with mute and honest unsupported-language guidance.
- [x] 31 voice tests and browser checks pass for five fallback languages, native priority, mute, missing/unsupported voices and phone fit; physical phone sound remains untested.

# Translator speech reliability and cloud research
- [x] Retain speech utterances, serialize native playback and recover paused or stalled queues with cancellation cleanup.
- [x] Verify 38 speech/voice tests and simulated desktop/phone playback, including paused recovery, repeated testing, tab cancellation and stalled-start guidance; physical Realme audio remains untested.
- [x] Research Google Cloud TTS and Sarvam regional voices; do not enable either because free-only operation does not authorise billable services.

# Translator phone and tablet app view
- [x] Add compact app header, pill language selectors, three-action dock and tucked-away voice settings; preserve all modes and desktop behavior.
- [x] Browser checks at 390, 678, 820 and 1280px pass for all modes, settings, simulated speech captions, microphone Stop and screen fit. Physical phone audio remains untested.

# Translator desktop four-tab view
- [x] Add compact desktop header, four grouped tabs, tucked-away settings and paired source/translation captions without changing the phone dock or speech behavior.
- [x] Browser checks pass at 1280px for all four tabs, interpreter selection, paired captions and settings, and at 390/678/820px for the unchanged dock and all modes. Speech/voice regression tests pass; physical phone audio is not tested.

# Translator activity history and compact PC view
- [x] Add private three-day automatic text history, saved items and individual/bulk deletion across supported result paths.
- [x] Compact desktop controls, explanations and caption area while preserving phone/tablet navigation.
- [x] Verify retention/access rules with 47 tests; real private original uploads/downloads, save/unsave/reload, individual/bulk deletion, guest denial and layouts at 1280/678/390px passed.
- [x] Include owner-requested private original media in three-day history, with protected playback/download and matching expiry/deletion; all temporary check records and files removed.
- [x] Hourly protected cleanup configured; expiry is hidden at three days, with original-file removal up to one hour later (bounded batches for heavy backlogs).

# Automatic two-language conversation
- [x] Add compact Auto toggle, explicit audio-sharing consent and bounded hands-free phrase detection using staff-protected Groq.
- [x] Verify selected-language direction, sequential results, cancellation, provider guards and phone/PC fit; simulated audio/provider browser checks passed, physical phone audio and actual Groq transcription remain untested.
- [x] Owner confirmed Google fallback OFF; no Google Speech integration or audio sharing.

# Compact translator and shared live Auto
- [x] Shrink language roles and remove duplicate manual-language badges.
- [x] Start two-way Auto in Conversation, Interpreter and Live Voice without forcing Conversation.
- [x] 53 focused tests and signed-in simulated two-direction browser checks pass; compact roles fit at 1280/678/390/320px, retaining consent and Google OFF. Actual Groq service and physical phone audio remain untested.

# Translator clear compact view
- [x] Bound desktop/tablet widths, remove oversized empty transcript heights and tighten the phone dock; browser checks passed at 1280, 820, 678, 393 and 320px for compact sizes, visible roles, swap, menus and no overflow.

# Translator straight alignment
- [x] Align language controls with the transcript edges; six screen-size checks passed for edge alignment, swapping and no overflow.

# Flying bird idle screensaver
- [x] Add one-minute kingfisher and peacock flight without changing website controls; 15 tests and real one-minute desktop/tablet browser checks pass, including dismissal and menu access. Touch and reduced-motion protections verified.

# Live website guide
- [x] Replace the fullscreen cartoon screensaver with a 30-second in-page guide, alternating realistic generated bird portraits and highlighting existing features.
- [x] Verify timing, navigation, dismissal, safeguards and desktop/tablet/phone fit; 14 tests pass, with real idle browser checks at 1280, 769, 393 and 320px and all eight guide tips checked.

# Kingfisher flying guide
- [x] Replace alternating portraits with one realistic animated flying kingfisher, playful fish catching and automatic feature introductions on the visible page.
- [x] Verify beak targeting, navigation, dismissal and desktop/tablet/phone fit; 17 tests and three-size browser checks passed, including all eight tips and real assistant/menu actions.

# Kingfisher natural flight
- [x] One continuous top-to-bottom flight with tiny icon name labels, a one-second colourful fish catch, and no guide box, highlighter or close button; 16 tests and 769, 1280 and 393px browser flights passed.

# Kingfisher whole-page flight
- [x] Roam the entire page top to bottom and left to right with automatic scrolling, a hover-and-dive fish catch, and one journey without repeats; 18 tests and full real-time flights at 1280, 769 and 393px passed.

# Kingfisher varied actions
- [x] Shorten idle to 15 seconds, reduce fish size, add visible feet and perching, varied glides and a continuous edge excursion.
- [x] Check idle, swallow, continuous flight, whole-page scrolling and website controls; 20 tests pass, real 15-second start verified, and History-page action checks pass on tablet and phone.

# Kingfisher desktop-pet inspired refinement
- [x] Remove added feet and refine hovering, banking, dive and upward-recovery poses without copying desktop software artwork; 21 tests pass and real-time desktop/phone checks confirm visibility and menu use.
- [x] Verify whole-page travel, fish catch and menu use at 1280, 874, 769 and 393px; all seven flight actions observed and real-time catch/swallow passed. No verified 100-pose downloadable library was found.

# Expanded kingfisher action atlas
- [x] Connect 120 original generated frames to multi-directional flight, downward spotting, fast dive, catch and swallow; preserve 15-second start, no feet and existing controls. 23 tests pass.
- [x] Check transparent artwork, timing, whole-page flight and desktop/tablet/phone appearance. Real-time journeys pass at 1280, 769 and 393px with spot/dive/catch/swallow, continued flight and usable menus; final phone swallow artwork checked separately.

# Restore original kingfisher appearance
- [x] Restore original vibrant artwork and compatible dive/fish rendering, preserving flight behaviour; 23 focused tests pass.
- [x] Verify focused tests and live PC/tablet/phone flight and fish visibility; 1280×1800, 874×585 and 393×760 checks confirm original artwork, visible catch, swallow, continued flight and usable menus.

# Kingfisher sighting and head-first fish turn
- [x] Add downward sighting bobs and a beak-held head-first fish turn before the one-second swallow; retain original artwork. All 25 focused tests pass.
- [x] Verify timing, continuous motion and desktop/tablet/phone appearance; real-time 393×760 and 874×585 checks pass, plus controlled-clock 1280×1800 journey. All three confirm spotting, dive, turn/head-first/swallow, continued original flight and usable menu.

# Dedicated HD kingfisher actions
- [x] Added 18 transparent double-resolution poses for hunting, landing, perching, flight and post-catch sequences; regular flight retains the original four-frame bird. All 27 focused tests pass.
- [x] Reviewed the supplied Adobe Stock search references for perch, diving and splash-exit; no stock images copied.
- [x] All 27 focused tests verify action selection, original flight and fish timing. Browser checks at 1280×1800, 874×585 and 393×760 confirm loaded 296px HD perch artwork and usable menus. Long full-journey browser recording did not finish reliably, so it is not claimed verified.

# Focused realistic kingfisher hunt
- [x] Remove distracting pose cycling and frozen-flight artwork; keep calm scan/head-lock and original flight.
- [x] All 28 focused tests pass for retained hunting actions, rejected poses and one-second fish timing.
- [x] PC/tablet/phone live checks pass at 1280×1800, 874×585 and 393×760: calm scan/head-lock, launch, dive, fish turn/swallow, continued original flight, no rejected poses and usable menus.

# Continuous round-trip flight
- [x] Removed sitting poses; icons use a steady original wingbeat, and fish-flip artwork is restricted to catches. All 29 tests pass, including the down-and-up journey and animated-icon facing lock.
- [x] PC/tablet/phone checks pass for stable icon flight, no sitting poses, fish-only flip and menus; scrollable About pages return to the top.
- [x] Homepage check at 874×585 passes: reaches the bottom (scroll 6998), returns to scroll 0, keeps original flight at icons, fishing-only flip and usable menu. Background video was paused for controlled-clock verification.

# Realistic two-wing kingfisher revision
- [x] Replace regular flight with four aligned HD near/far-wing frames; retain idle timing, fishing and round trip.
- [x] Create and inspect revised numbered Poses 1–7 with short red branch-gripping feet; deliver for owner review, keep sitting artwork out of the live journey.
- [x] All 29 focused tests pass; live two-wing artwork loads and menus work at 1280×1800, 874×585 and 393×760. Full round-trip browser recording cancelled; round trip and fishing remain unit-tested, not newly browser-verified.

# Additional kingfisher dive references
- [x] Create original vertical plunge and spread-wing angled strike artwork inspired by the owner's two new references; stock photographs are not copied into the app.
- [x] Connect only the hunting poses, preserving regular flight and controls; 29 tests pass, both 296px images decode and appear during a controlled-clock desktop hunt, and the menu remains usable. Phone/tablet appearance was not newly checked.

# Reject numbered kingfisher Poses 1–7
- [x] Remove the seven unused pose asset references and save the owner's rejection, superseding the perching approval; regular flight and hunting remain unchanged.
- [x] All 29 focused bird tests pass, including the full-journey exclusion check; build check passes. No new artwork or animation changes.

# Varied natural wingbeats
- [x] Add synchronized faster wingbeats, completed-stroke short glides, subtle stroke lift and smooth banking without changing artwork or reinstating Poses 1–7.
- [x] All 31 focused tests pass. Browser checks at 1280×1800, 874×585 and 393×760 exercise four-frame flight, varied wingbeat modes and usable menus; desktop also shows short glides. Fishing and full round trip are covered by tests, not newly browser-checked.

# Vibrant kingfisher and complete icon tour
- [x] Add original dimensional HD breach/recovery artwork with natural feet, preserving excluded poses and continuous regular flight.
- [x] Visit available public icons without skipping below-fold targets or activating controls; 35 focused tests pass, including order, unique introductions and airborne feet.
- [x] All 35 focused tests and build checks pass. Desktop homepage hunt confirms new poses, feet and Facebook/Instagram/AI introductions; tablet/phone History-page hunts confirm new poses, feet and usable menus. Real-time 15-second start checked at 874×585. Full every-icon round-trip browser coverage remains unverified; ordering and one-time introductions are covered by tests.

# Final kingfisher feet in both placements
- [x] Add a new natural-foot icon perch, preserving flight and water-exit feet.
- [x] Verify phone-layout perching, water-exit feet and usable menu in real time; desktop actions previously checked, tablet not newly verified. Focused tests pass.

# Kingfisher post-catch feet
- [x] Update fish handling and wet-shiver artwork with approved short coral-orange feet.
- [x] All 39 bird tests and build checks pass; real-time 1280×1800, 874×585 and 393×760 checks confirm all four new post-catch frames, visible wet-shiver feet, tucked normal flight and usable menus.

# Hostinger kingfisher artwork
- [x] Bundle all ten active kingfisher images under public/website-guide and use same-origin image paths without changing animation.
- [x] All ten images decode with preview-only asset requests blocked; real idle flight and menu access pass, 39 bird tests pass, and production output contains all ten images unchanged.
- [ ] Confirm the live Hostinger rollout after GitHub Actions deploys this commit; GitHub deployment access is not available here.

# Responsive kingfisher and resting controls
- [x] Add six original reference-inspired actions and a resting portrait, with 112/92/72px common canvases.
- [x] Settle after the full round trip, click to return smoothly to rest, and stay parked until explicitly woken.
- [x] All 43 bird tests and build checks pass; controlled-clock browser checks at 1280/820/390px confirm sizes, rest/wake and usable menus. Original artwork is bundled under public/website-guide for Hostinger; live deployment remains unverified.

# Coherent kingfisher journey
- [x] Normalize hunting proportions and remove mismatched static reference actions and icon sitting.
- [x] Fish once at the actual page bottom, introduce icons in order, return to the resting badge, and retain click-to-rest/wake; all 46 focused tests pass.
- [x] All 46 focused tests and compilation pass; real-time idle flight, 112/92/72px sizing, rest/wake and menu controls pass at 1280/820/390px. Full homepage controlled-clock journey was cancelled; every-icon order and complete bottom/up journey are test-covered.
- [ ] Confirm the live Hostinger rollout after the existing GitHub Actions pipeline deploys; external deployment access is unavailable here.

# Kingfisher sitting restoration
- [x] Restore brief natural-foot perching on suitable icons and an immediately visible resting badge; 48 focused tests pass.
- [x] Check perching, rest/wake and device sizes: 48 tests pass; PC 1280px, tablet 820px and phone 390px browser checks pass.

# Row-by-row kingfisher introductions
- [x] Order top-to-bottom alternating horizontal rows, finishing each before scrolling further.
- [x] Add matching original spotting, surface-strike and droplet-rise poses; retain feet and rest controls.
- [x] 51 focused tests pass for row order, fixed-row camera, hunting and rest; browser verified visible introductions, 112/92/72px sizes and rest/restart on PC/tablet/phone. Full multi-row journey is test-covered; full browser journey and Hostinger deployment remain unverified.

# Clearer hunting pose timing
- [x] Extend spotting, surface strike and rising artwork visibility without extending the one-second fish swallow; 52 focused tests pass.
- [x] Browser-isolated hunting check confirms the three poses in order, readable dwell and return to rest. Full homepage tour and Hostinger rollout remain unverified.

# Visible kingfisher flight and occasional resting
- [x] Reduce icon sitting to occasional breathing pauses and follow the moving bird while scrolling.
- [x] Create coherent original hunting and landing artwork and gently land at the resting badge.
- [x] 58 focused tests pass for timing, visible camera approaches, occasional perches and landing; PC/tablet/phone browser checks confirm visible flight and gentle click-to-rest.
- [x] Full journey is covered by tests; full homepage controlled-clock browser run did not finish and was stopped. Complete browser tour remains unverified; no work is running.

# Reliable bird introductions and periodic perching
- [x] Restore button/icon labels and beak touches, including fixed controls without exact scroll alignment.
- [x] Add occasional 1.5-second settled perches and small edge swoops between rows.
- [x] All 61 tests pass; real PC/tablet/phone homepage checks confirm visible name introductions and click-to-rest landing. Periodic perches, full row order, and edge re-entry are unit-tested, not fully browser-verified; Hostinger rollout remains unverified.

# Automatic assistant feature knowledge
- [x] Share public feature instructions between website builds, the deployed assistant and offline fallback, including Kingfisher controls and private-data limits.
- [x] Remove stale question-level knowledge caching and select the newest website release; public announcements are also fetched per question.
- [x] Test the knowledge pipeline, deploy the assistant and check a real Kingfisher question; HTTP 200 and correct start/rest instructions verified. Add automatic Hostinger pre-deployment knowledge checks.
- [ ] Confirm Hostinger has deployed the updated knowledge release; GitHub Actions deployment access is unavailable here.

# Ordered kingfisher dive and catch
- [x] Use the supplied image for eight ordered hunting stages, keeping the existing scrolling, introductions and final rest.
- [x] Keep the fish visible through takeoff and spread-wing flight; update and deploy assistant knowledge. All 71 focused tests pass. Isolated browser hunting and final rest pass at 1280, 820 and 390px; complete unmodified page tour and Hostinger rollout remain unverified.

# Prepared kingfisher pose library
- [x] Extract 34 transparent idle, flight and turning poses from the supplied sheet; keep current animation unchanged and do not run animation tests, as requested.
- [x] Connect the prepared set using the owner-approved nine-state sequence.

# Additional kingfisher action references
- [x] Prepare 24 separate transparent sitting, head movement, feather, wing, hopping, flying and landing poses from the new supplied sheet; leave the active animation unchanged and run no animation tests.
- [x] Arrange and connect all 24 action references using the approved resting, takeoff, hovering and landing sequence.

# Approved nine-state kingfisher animation
- [x] Connect all 58 prepared frames in appropriate flight, turn, rest, launch and landing sequences; retain controls and bird-follow scrolling.
- [x] Replace spiral with beak-first hunting; update and deploy the public assistant description.
- [x] All 77 focused tests pass. Browser checks at 1280/820/390px verify living rest, takeoff, ten-frame flight, click-to-rest, isolated beak-first hunt and final rest. Full unmodified page tour and Hostinger rollout remain unverified.

# Steady kingfisher flight
- [x] Remove artificial cruise/hover bobbing, velocity-driven pitch and wing skew while preserving controls, artwork and scrolling. Update assistant knowledge.
- [x] Skip animation tests and browser checks at the owner’s request; visual result remains unverified.

# Steady kingfisher head in flight
- [x] Align all ten flying pictures and the twelve side-facing turning pictures to one head position and size; bill tip measured within 1px across all ten wing frames in the running site; 71 focused tests pass. The two head-on turn pictures per direction are unchanged; full tour and Hostinger rollout unverified.
- [x] Also align the hovering and last take-off pictures, and place the flying beak on the same point the fishing pictures use, so there is no jump at icons, take-off or the start of fishing.
- [x] Superseded by owner approval to replace older turns with the latest complete uploaded 16-frame turns.

# Approved V3 Kingfisher preview
- [x] Preserve restoration checkpoint 3939416 and existing mascot fallback; keep Hostinger deployment unchanged and suppress deployment for this preview commit.
- [x] Integrate supplied registered sequence sheets, deterministic states, visible-only tour, retained pending fishing until natural footer arrival, pond effects and gentle settling.
- [x] Update build-emitted public assistant knowledge without deploying the live function before approval.
- [x] Check timing, cancellation, assets and rendered desktop/tablet/phone previews; deliver QA, slow source-pose animation and labelled rendered checkpoint slideshow. Continuous browser recording was not verified; owner should review live motion before approval.
- [ ] Publish only after owner approves the preview and QA.

- [x] Verify no automatic scrolling, visible-only introductions, retained deferred fishing, and courtesy return after natural scrolling; 49 tests and actual 1280/820/390px browser runs pass.

# Kingfisher transition repairs
- [x] Restore takeoff and calm direction changes; preserve visible-only touring and deferred fishing.
- [x] Keep the bird and resting ring continuous through landing; real desktop/tablet/phone takeoff and rest checks pass, calibrated left turns observed on desktop/tablet; 46 focused tests pass.
- [x] Update public assistant preview knowledge; preserve preview-only release and suppress Hostinger deployment with the repair commit.

# Kingfisher circle and edge-flight repair
- [x] Restore persistent circle start/return, safe visible feature discovery and gentle edge sweeps; desktop edge exit/re-entry browser check passes.
- [x] Remove pose-transition transparency dips; 52 focused tests pass and browser checks at 1280/820/390/577px confirm clickable circle, opaque takeoff/landing, unchanged scroll and no page exceptions.
- [x] Update assistant preview knowledge and keep Hostinger publication held for approval; live function deployment remains intentionally held.

# Kingfisher takeoff, landing and fishing continuity
- [x] Keep bird size constant from seated to lift-off, show the circle only while seated, animate every fishing stage; 61 focused tests pass and step-by-step browser captures at 601x476 confirm takeoff, landing and the full catch.
- [ ] Hostinger publication and live assistant update wait for the owner's approval.

# Kingfisher constant size and reliable circle clicks
- [x] One bird size in every state, circle sized to fit; repeated clicks no longer cancel takeoff; 50 focused tests pass and a browser check at 866x585 confirms it.

# Natural kingfisher perch
- [x] Remove circle, maintain fixed scale, restore full edge exits and natural button resting; 52 animation tests and desktop/866px/phone preview checks pass.

# Latest uploaded Kingfisher artwork
- [x] Confirm all 184 extended frames decode, verify uploaded master identity, and replace older turns with complete 16-frame sequences.
- [x] Remove legacy Kingfisher images and inactive legacy guide; retain latest-package sheets, controls, size, perching and fishing.
- [x] Verify latest-artwork turns, fixed scale, landing and unchanged scroll in desktop/phone browsers; all 66 focused tests pass. Preview assistant knowledge updated; production publication remains awaiting owner approval.

# Kingfisher pose naming and sequence review
- [x] Visually review all 184 extended and 90 supplementary pose files; save meaningful action names, original paths and duplicate references.
- [x] Include final fish-exit frame and separate braking, touchdown, balance and rest; preserve controls, fixed size and visitor-only scrolling.
- [x] All 70 focused checks pass; 757x585 browser observes all fish-exit/swallow/settling frames with controlled clock, normal-speed landing checked, phone landing/controls pass. Publication remains held.
- [x] Inspect all 36 supplement frames: identical to existing package; use precise mouth-stage names and finish carry at a wingbeat boundary before phase-one swallow.

# Intelligent kingfisher behaviour
- [x] Verify beak-only introductions, safe periodic perches and normalized quiet-rest artwork; 61 focused tests pass and browser checks at 757/390/1280px confirm introductions, return, idle and unchanged scroll.
- [x] Keep production deployment held for approval; preview assistant knowledge updated, live deployment still awaits approval.

# Year-aware Tamil Panchangam festivals
- [x] Add reviewed supplementary 2027/2028 dates and independent Chennai calculations instead of repeating Gregorian dates.
- [x] All 47 calendar/festival tests pass; desktop/phone browsers confirm reviewed 2027/2028 dates, calculated 2029 labels and unchanged School Calendar.
- [x] Owner approved the final result and future routine releases without repeated approval; automatic Hostinger main-push release checks include calendar and assistant knowledge tests.
- [ ] Confirm Hostinger release after Git sync: the previous upload failed deleting an absent legacy folder; use FTP action v4.3.6, which handles missing folders safely, retaining FTPS and the 120-second timeout.
- [x] Deploy current school-chat function, including year-specific Tamil festival guidance and permanently hidden Kingfisher status; deployment succeeded and 55 release checks passed.

# Always-open Tamil festivals
- [x] Keep Tamil festivals open in Panchangam across date changes and reloads; desktop/phone checks pass, including header clicks and the independent School Calendar toggle.
- [x] Refresh and deploy live assistant instructions; 55 release tests and the build pass. Automatic Hostinger release starts after Git sync; completion remains covered by the pending release task above.

# Permanent Kingfisher cleanup
- [x] Remove all Kingfisher media directories, unused components, animation helpers, configurations and obsolete tests; retain only retired-feature assistant guidance.
- [x] All 56 release tests pass; desktop/phone homepage and menu checks pass with no bird media requests. Updated school-chat deployed successfully; save the automatic Hostinger release with the cleanup commit.

# Tamil Panchangam monthly calendar
- [x] Add monthly Tamil date grid with selected-date details and unchanged School Calendar.
- [x] Include Tamil-only monthly festivals and twelve academic-year month cards below it.
- [x] All 67 focused tests pass; browser checks at 1280, 871 and 390 px confirm dates, festivals, academic months, navigation, reload and unchanged School Calendar. Live school-chat knowledge deployed; Hostinger release follows Git sync, completion remains unconfirmed.

# Professional homepage activity videos
- [x] Optimize all six uploaded activities at full length, with no added branding, correct orientation and smooth web playback.
- [x] Replace the existing six tour MP4s and thumbnails, update titles/topics, and preserve all controls.
- [x] Verify exports, desktop/tablet/phone playback, focused tests and automatic-release readiness; 72 tests and all six real-clip playback checks pass. Hostinger completion is not yet verified.

# School-sketch activity video surrounds
- [x] Replace embedded bars and blurred surrounds in Shapes Activity and Yellow Fiesta with school-themed sketches, preserving complete footage and audio.
- [x] Gently brighten Colouring Activity classroom colours without object repainting or control changes.
- [x] Full-duration H264/AAC faststart audits, 64 focused tests, desktop/tablet/phone playback and release build pass; all six full MP4s verified in dist. Unrelated broader-suite failures remain in translator tests, calendar tests and missing blog narration. Save the automatic Hostinger release; deployment completion is not yet verified.

# Shishu Theatre instrumental music
- [x] Generate a Playful & Magical Theatre instrumental preview, trimmed and faded to the verified 51.3535-second video duration; deliver it for listening.
- [x] Generate and deliver the livelier magical instrumental revision, with a verified 51.3535-second MP3 and gentle fades.
- [x] Applied the requested livelier take with music only; exact picture-stream hash, full-duration AAC/faststart checks, 9 tests, desktop/tablet/phone music playback and release build pass. Automatic Hostinger release saved; deployment completion remains unverified.

# Yellow Fiesta empty-space-only artwork
- [x] Reframe from the original source so landscape scenes fill the video without artwork and narrower scenes retain all real content.
- [x] Cover the full empty yellow surround with the chosen celebration artwork, without covering real scene objects; full-duration/audio audit and real playback at 30s and 540s pass on desktop/tablet/phone.

# Full-length tour smooth playback
- [x] Pause background playback while the viewer is open; block gesture/visibility restarts and resume without resetting on close. Six playback tests and desktop/tablet/phone pause-resume checks pass.
- [x] Optimize five heavier full-length MP4s with identical frame counts, dimensions and audio; preserve the finished Yellow Fiesta artwork. Combined download weight reduced by about 34%, with Shapes Activity unchanged.
- [x] Uploaded/replaced verified optimized media; all 69 playback/release tests, all six video starts on desktop/tablet/phone, full-video decode audits and pause/resume checks pass. Desktop headless playback still drops frames; uninterrupted playback is not guaranteed. Saved for automatic Hostinger release; deployment completion remains unverified.

# Consistent staff banner access
- [x] Match Parents Gallery staff sign-in/sign-out buttons on Photo Gallery, Video Gallery, Events, Kindle Reader and Celebration Studio without changing permissions.
- [x] All 19 focused tests and 15 desktop/tablet/phone destination and Studio-gate checks pass; compilation is clean. Sign-out success/failure covered with mocked auth; real account sign-out and deployment completion are not verified. Save for automatic release.

# Translator sign-in required
- [x] Guest translator controls open the existing in-page sign-in without starting microphones, cameras or translation; signed-in operation and staff-only Auto rules retained.
- [x] Deployed Google translation service verifies school-account sign-in; live guest request returns 401. All 50 focused tests and desktop/tablet/phone guest checks pass; signed-in school-account microphone and Photo access pass with a simulated microphone. Real microphone/audio and Hostinger completion are not verified.

# Header page translation
- [x] Add an icon-only Google translator before Call Us, with hover/focus guidance and click-only loading.
- [x] All 12 focused tests and real Google language-selector checks at 1280, 808, 390 and 1147 px pass; clean compilation. Save automatic release; Hostinger completion remains unverified.

# Translator top-bar page translation
- [x] Move the page-translation globe from Settings into the compact top bar; keep click-only loading and guest page-text access without unlocking microphones.
- [x] All 30 affected tests, clean compilation and real Google selector checks at desktop, tablet and phone pass. Hostinger deployment completion remains unverified.

# GitHub media copies
- [x] Copy all four images and the four tour MP4s within the file limit directly into the project, preserving exact bytes and existing playback URLs.
- [x] Exact-byte checks pass for all eight repository copies; the homepage photo and all six full-length videos play in the running app, seven playback tests pass and compilation is clean. Save the automatic release; GitHub sync and Hostinger completion are not yet verified.
- [ ] Store Impression Activity and Yellow Fiesta directly in GitHub: blocked by Lovable's 10 MB file-writing limit; keep their full-length media-storage fallback unchanged.

# Website photo loading
- [x] Improve full-screen photo switching with immediate previews, neighbouring-photo preparation and unobstructed navigation; all nine gallery tests and desktop/tablet/phone slow-download checks pass. Preserve the selected photo during upload refreshes. Compilation is clean; save automatic release, with Hostinger completion unverified.
- [x] Optimize oversized local photographs without cropping; retain direct GitHub storage and leave video media and private parent albums unchanged.
- [x] Provide small previews for public gallery cards and defer off-screen homepage photos.
- [x] All 35 optimized photos decode; their total falls from 86.07 MB to 14.40 MB. All 18 focused tests, clean compilation and desktop/tablet/phone photo, gallery-zoom and tour checks pass. Existing small-screen social-dock overlap can cover the gallery Next arrow; direct photo dots still work and controls remain unchanged. Save the automatic release; deployment completion is not yet verified.
