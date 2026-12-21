# Changelog

## 0.3.16

- Support TokensCowork 0.8.3 (DSH 0.2.3-alpha.4, Cordis 4.2.0-alpha.3 and React 19) and 0.8.6 (DSH 0.3.0-rc.3), while retaining TokensCowork 0.7.19 and the existing compatibility declarations.

## 0.3.15

- Select single-choice media options on mouse hover, retaining the selected value after the pointer leaves without advancing the wizard.
- Let Space / Enter advance from the card, selected option, or Next button using the latest choice. Preserve text entry and IME shortcuts, ignore held-key repeats, and guard duplicate submissions.

## 0.3.14

- Remove legacy Image 2 (`image2`) from image-generation/editing choices, discovery, and tool schemas while preserving Image 2.6 Sunburst / Flare. Normalize stored legacy defaults to H3 Image / Qwen Image in memory and discard incompatible historical settings before re-selection.
- Recover omitted optional generation arguments only from the current Session/user-request/intent's unexpired wizard confirmation, preserving the selected H3 Image 1k / 2k resolution and explicit model/reference/frame choices on the first call. Keep required-field validation, reject explicit parameter changes, and prohibit recovery after cancellation or across requests.
- Fix the composer being bypassed on desktop cards exposing `dismiss()` instead of `cancel()`. Support both carriers, keep read-only review cards on the native renderer, and make X cancel the wizard even when native dismissal would only hide its panel.
- Emit canonical model labels from the Host as well as the Client, translating answers back to unchanged API IDs. Regress actual Host questions against the desktop's PendingQuestion and competing native composer through SlotCore.
- Always show the initial prompt card, with a default use-current-prompt choice, multiline editing, and explicit conversation-image/frame choices when attachments are available.
- Display friendly model names (H3 Image, Image 2.6 Sunburst / Flare, Qwen Image, H3, LTX 2.5) without changing API model identifiers or selected wire values.
- Show image, image-edit, and video generation status directly in chat from the tool call onward, retaining a processing state after foreground polling times out.
- Stream generated S3 videos through a TLS 1.2 Host route with Range / HEAD support to avoid direct Electron TLS resets; add playback retry without resubmitting generation or saving the entire video locally.
- Add MiniMax H3 Image (`minimax_h3_image`) and GPT Image 2.6 Sunburst / Flare to both text-to-image and image-editing wizards and tools.
- Select image options by model: H3 Image supports confirmed 1k / 2k resolution with 2k selected by default; Image2.6 exposes only exact 1:1, 3:2, and 2:3 static ratios and uses PNG / auto quality / high complexity.
- Send H3 Image references without the unsupported type field and preserve existing image model request bodies. Set defaults to H3 Image for generation, Qwen Image for editing, and H3 for video.
- Remove LTX 2.3 and both Seedance models from generation, retaining MiniMax H3 and LTX 2.5 in that order. Normalize stored removed-model defaults to H3 without changing profile files, discard incompatible historical settings, and reject explicit removed-model requests.
- Preserve bilingual UI, default selection, Skip / cancel behavior, confirmation binding, uploads, task recovery, and inline media results; add regression coverage for the new model contracts.
- Advance immediately after every single-choice click, including the last question in a group; guard duplicate submissions and complete the wizard without a final parameter-review page.
- Add an inline-image preview with fit-to-window, actual size, zoom, scrolling, and Escape / close-button dismissal while retaining the independent download action.

## 0.3.13

- Add Chinese and English marketplace names and summaries through the package's `tokenscowork` metadata so Community Plugin Market follows the active TokensCowork language.
- Preserve the 0.3.12 Host/Client bundles, generation behavior, and supported runtime ranges.

## 0.3.12

- Preserve the published 0.3.11 signed `Host` validation and all existing model, confirmation, and request contracts.
- Recover reference-image uploads after an explicit `ECONNRESET` by retrying the same signed request once over TLS 1.2; cover presigned and direct R2 uploads used by image editing and first/last-frame video generation.
- Retry transient generated-image downloads without creating another generation task, with a TLS 1.2 fallback for connection resets.
- Keep `media_task_status` polling the existing image or video task through transient delays and return recoverable timeout state instead of submitting replacement work.
- Promote successful generated/edited images and completed videos from the Called tools group into the chat, while keeping the tool card as a compatible fallback on older TokensCowork clients.
- Add built-in Chinese and English client dictionaries that follow the active TokensCowork language without changing Host wire values.
- Add verified compatibility coverage for TokensCowork 0.5.25 / DSH 0.1.5-rc.2 and TokensCowork 0.7.13 / DSH 0.2.1-rc.2 / Cordis 4.0.5.

## 0.3.11

- Fix image uploads when TokensAPI includes Host in required_headers: validate it against the upload URL authority and let the HTTP client generate the header.
- Continue rejecting mismatched hosts or ports, duplicate headers, header injection, and authentication headers.
- Add upload regressions; preserve the published 0.3.10 runtime compatibility and scoped-session image rendering fixes.
- Verified by 65 automated tests and user acceptance of the image-edit upload flow.

## 0.3.10

- Add verified compatibility with TokensCowork 0.7.5 / DSH 0.2.1-rc.2 / Cordis 4.0.5.
- Read image attachments using the result card’s scoped Session identity.
- Pin the development SDK and add scoped-image and real React/Cordis browser regressions.
- Keep generation models, confirmation rules and request parameters unchanged.

## 0.3.9

- Add explicit peer compatibility for the DSH runtime lines used by legacy TokensCowork, the intermediate alpha runtime, and TokensCowork 0.5.1.
- Remove the obsolete `@deepseek-ai/dsh-client-runtime` client injection and peer dependency; the media client bundle does not import it, and TokensCowork 0.5.1 no longer ships it.
- Declare the supported DSH engine range and Cordis 4.x peer range for install-time and compatibility-check validation.
- Add package-metadata regression coverage for the supported peer ranges and removed runtime dependency.

## 0.3.8

- Add a TokensCowork 0.5.1-compatible media question composer that visibly selects one default option and lets Space or Enter confirm it.
- Keep the recommendation marker only on the default model while preserving default selections for Prompt enhancement, history reuse, output parameters, and final confirmation.
- Make the wizard's Skip action apply the current question's default option and continue instead of returning an empty answer.
- Make the close button cancel the media wizard at every stage, block reopening or generation for the same user request, and allow a fresh flow only after the next user message.
- Track successful generation confirmation inside the plugin by session, user request, intent, and exact parameters so models do not need to transfer an internal confirmation ID.
- Reject missing, expired, cancelled, cross-request, or changed-parameter generation attempts before uploading inputs or calling TokensAPI.
- Add cancellation, skip-default, confirmation-binding, injected-message, and TokensCowork 0.5.1 regression coverage without making paid production requests.

## 0.3.7

- Stop automatically downloading completed videos to the local output directory.
- Render completed videos directly from the TokensAPI remote URL, preserving the inline video player for both initial generation and `media_task_status` recovery.

## 0.3.6

- Add one valid `initialSelected` value to every wizard question with options so compatible TokensCowork clients can render a default selected state without adding recommendation badges.
- Use safe or capability-defined defaults for reuse decisions, media settings, audio, quantity, and confirmation steps.
- Default historical-context questions to reuse, while keeping Prompt enhancement selected when enhancement is available.
- Give image downloads collision-resistant names containing the image index, local timestamp, and task-ID suffix.
- Require confirmed image and video output parameters at the final tool boundary, preventing missing wizard values from silently submitting tasks with different defaults.

## 0.3.5

- Limited the `（推荐）` marker to the default model in model-selection questions, changed the default recommended video model to `minimax_h3`, and left all other wizard choices and the final summary unmarked.
- Switched the default first-party image upload endpoint to `POST /v1/assets/images` with the existing `TOKENSAPI_API_KEY`.
- Added strict parsing and validation for `upload_url`, `access_url`, `upload_method`, `required_headers`, and `upload_expires_at` while retaining the legacy `{ success, data }` response as an explicit compatibility path.
- Moved the complete S3 upload operation into the Host with raw image bytes, exact signed headers, disabled redirects, and acceptance of any successful HTTP 2xx response.
- Added safeguards for HTTPS URLs, signed content length/type, expiry margin, duplicate or malformed headers, and sensitive identity headers that must never be forwarded to S3.
- Added clear signing failures for HTTP 400/401/403/413/429/503 and prevented invalid grants or failed object uploads from reaching media task submission.
- Added parser, validation, Host upload, API-key isolation, legacy-account compatibility, and failure-path tests without making real TokensAPI, S3, or paid generation requests.

## 0.3.4

- Added an explicit context-reuse consent gate for prior Prompt, reference images or frame inputs, and generation settings.
- Separated current-request parameters from historical same-intent task candidates so new media tasks no longer silently inherit previous values.
- Added per-category explicit reuse/reset decisions, current-request precedence, compatibility filtering, and reuse-source summaries.
- Replaced the UI-triggering English recommendation suffix with plain `（推荐）` text across wizard choices, and renamed default-model labels from `（插件默认）` to `（推荐）`.
- Added the complete current Prompt and its source to the Prompt-enhancement question before the user chooses whether to enhance it.
- Reused one idempotency key for every retry of the same in-process media submission, including repeated tool calls whose uploaded reference URLs changed.
- Adopted task IDs returned by HTTP 429 responses, respected `Retry-After`, and prevented known or uncertain submissions from silently creating a new task.
- Added transient status-poll recovery with bounded backoff for network failures, HTTP 408/425/429, and server errors; unchanged progress no longer implies failure.
- Preserved the task ID, last status, and progress when foreground polling times out so the existing `media_task_status` tool can recover the result without resubmission.
- Added network-failure, idempotency, 429, stalled-progress, timeout, and non-retryable-error regression tests without making paid production calls.

## 0.3.3

- Added `ltx_2_5`, `seedance_2_5`, and `minimax_h3` to the video model catalog while retaining `ltx_2_3` and `seedance_2_0`.
- Added a shared video capability matrix for model-specific durations, resolutions, aspect ratios, frame-input modes, and generated-audio behavior.
- Added dynamic wizard choices and validation for all five video models, including explanatory `adaptive` labels for Seedance 2.5.
- Marked LTX 2.3, LTX 2.5, and MiniMax H3 audio as fixed on; Seedance 2.0 and Seedance 2.5 expose an audio switch that defaults to enabled.
- Added model-aware request construction: LTX 2.3 omits the audio parameter, LTX 2.5 and MiniMax H3 send `generate_audio: true`, and Seedance forwards the selected boolean.
- Restricted LTX 2.5 to `720p` and `1080p`; `1440p` is not exposed or accepted by the plugin.
- Added pre-submission validation for invalid durations, resolutions, aspect ratios, frame combinations, and attempts to disable required audio.
- Added capability, wizard, request-body, `adaptive`-label, and regression tests without making paid production generation calls.
- Set `ltx_2_5` as the default video model while keeping the fixed display order `minimax_h3`, `ltx_2_5`, `ltx_2_3`, `seedance_2_5`, `seedance_2_0`.
- Removed the recommendation badge from the video model list; the default model now uses a plain `（插件默认）` label.

## 0.3.2

- Added a compact in-image download icon to generated and edited image result cards.
- Reused the existing restricted same-origin download route for TokensAPI S3 images and direct Blob downloads for conversation attachments.
- Added a client-bundle regression test to prevent the image download action from disappearing from future releases.

## 0.3.1

- Fixed the web client bundle to register `@tokensapi/dsh-media-gen`, matching the published package name and preventing Harness plugin-loader startup failures.
- Added build-time and test-time checks that reject future package-name and client-module-ID mismatches.

## 0.3.0

- Published under the `@tokensapi` npm scope with clear attribution to the upstream `@tokens/dsh-media-gen` project.
- Added direct image editing from current DSH conversation attachments through the official attachment store.
- Added latest, first, last, 1-based, and current-session attachment-id selectors for uploaded images.
- Added context-aware intent and parameter extraction guidance and a missing-parameter-only media wizard.
- Added known-parameter normalization and model-aware validation for models, aspect ratios, counts, durations, resolutions, and input-image roles.
- Removed redundant confirmation for unchanged user prompts while retaining confirmation for enhanced prompts.
- Added explicit final-confirmation skipping only when requested by the user.
- Added R2/S3 reference-image upload support alongside TokensAPI presigned upload.
- Added focused context-wizard and conversation-attachment regression tests.

## 0.2.2

- Enabled prompt enhancement by default.
- Reused `TOKENSAPI_API_KEY` for prompt enhancement by default.
- Changed the default enhancement endpoint to `https://tokensapi.ai/v1` and the default enhancement model to `deepseek-v4-flash`.
- Kept the verified video model list unchanged (`ltx_2_3`, `seedance_2_0`).

## 0.2.1

- Replaced the duplicate generic default-model wizard option with a single named option such as `z_image_turbo（插件默认，推荐）`.
- Added a complete Chinese tarball distribution, installation, credential, restart, verification, and troubleshooting guide.

## 0.2.0

- Rebuilt the plugin as a formal source project with reproducible builds.
- Locked initial compatibility to DeepSeek Harness 0.1.0-rc.8.
- Added multi-image result handling and DSH attachment rendering.
- Added attachment-first image loading with remote URL fallback.
- Removed third-party temporary image hosts.
- Added TokensAPI first-party presigned local-image upload (`presign` POST → raw-byte PUT → `access_url`) with account and API-key authentication modes; public task APIs continue to receive HTTPS reference URLs.
- Corrected image-conditioned video requests to the documented `frame_images` protocol.
- Added video local saving, a restricted same-origin MP4 route with byte-range support, adaptive player aspect ratios, and explicit remote/local fallbacks.
- Added task-result recovery for completed image and video jobs.
- Replaced public image pixel-size choices with documented aspect ratios only.
- Restricted image editing to the supported `image2` and `qwen_image` models across configuration, wizard choices, tool schema, and runtime validation; `z_image_turbo` remains text-to-image only.
- Added a strict ordered wizard state machine requiring prompt, model-strategy, and one final full-summary confirmation; removed the redundant separate output-parameter confirmation. Default-model selection omits the `model` tool argument.
- Added model-aware video parameter choices: LTX workflow-default resolution and 3/5/8-second durations; Seedance 480p/720p/1080p resolution and 5/8/10/15-second durations.
- Added package metadata, tests, bilingual documentation, and cross-machine defaults.
