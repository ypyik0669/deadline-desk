# Deadline Desk

A browser-only student opportunity checker. Compare two source deadlines in a common time zone without uploading the dates or creating an account. Confirm the source before exporting an event if the times disagree. Cash awards and non-cash perks are shown separately as entered.

## Start
Open `index.html` with its adjacent files. Select **Try the real GenHacks example**, then inspect both dates. With the organizer selected, download `deadline.ics`: the start is 2026-12-26 22:00 UTC (December 27 at 06:00 in Malaysia). A calendar download does not automatically import or create an alarm. If clipboard access is unavailable, the app offers selectable text.

## Scope
The tool does not scrape websites, infer missing offsets, confirm eligibility, estimate winnings, or synchronize a downloaded event. For dates in a locale with daylight saving, verify the offset for that specific date and hour. Both source links in the sample are public references; the sample reflects the dates as checked on November 29, 2026. The website makes no background requests. Selecting a source link opens that website.

## Checks
`node --test core.test.js` exercises 7 logic checks. The managed Chromium preview was exercised through the real interface at desktop width and in a phone-width frame. Checked the 17-hour conflict, keyboard source selection, generated event bytes, clipboard, error and recovery, equal timestamps, and clearing inputs. No calendar account was modified; a physical iPhone import was not tested.

## Build and credits
Plain HTML, CSS and JavaScript, with no runtime package dependency. OpenAI ChatGPT and coding tools were used for development and QA. The event and prize references are from the linked source pages; this project is independent of the organizers.
