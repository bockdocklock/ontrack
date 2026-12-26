# Am I on track?

A free checker for Dublin High School students in Dublin, California. Choose your transcript, or tap in your classes and grades, to see:

- your GPA, your weighted GPA and your UC/CSU GPA
- the diploma credits you still need, out of 230
- which UC and CSU (A-G) requirements are still open
- the one thing to do first

## Please know

- **This is a student project. It is not an official school or district site.** Your counselor has the final word.
- **Your transcript and classes stay in your browser.** The file is read on your own device and is not sent anywhere. Your name, ID and birthday are not saved. There is no account, no ads and no cookies. If you clear your browser data, your classes are gone.
- **Visits are counted, people are not followed.** The site sends one of four fixed words ("New visitor", "Came back", "Got a result" or "Test") to a private Google Form, which adds the time. It never sends a name, a class, a grade or anything you type or upload. A small note in your browser keeps you from being counted twice. A browser that asks not to be tracked is not counted. If the counter is blocked, the site works the same.
- **AI helped build it**, both the code and the look.
- Rules change. The page lists its sources with dates, and what it can't check.

## How it works

It is plain HTML, CSS and JavaScript. There is nothing to install or build. Open `index.html`, or put the folder on any web host.

| File | What it does |
| --- | --- |
| `index.html` | the page and its main styles |
| `courses.js` | the class list |
| `engine.js` | the rules for credits, GPA and A-G |
| `transcript.js` | reads the classes out of a Dublin High transcript or report card |
| `page.js` | the steps, the search and the result |
| `count.js` | counts visits and results, and nothing else |
| `stadium.js`, `stadium.css` | the moving stadium |

`pdf.min.js` and `pdf.worker.min.js` are [PDF.js](https://github.com/mozilla/pdf.js) 6.5.438 by Mozilla, unchanged, under the Apache License 2.0 (see `pdfjs-license.txt`). `pdf.start.js` and `pdf.old.js` start it. They only load when someone opens a transcript.

The font is [Gabarito](https://github.com/naipefoundry/gabarito), under the SIL Open Font License (see `gabarito-license.txt`).

Found a mistake? Open an issue. Please don't put your grades or other private details in it.
