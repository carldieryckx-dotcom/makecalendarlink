/**
 * Use-case landing pages at /for/<slug>.
 *
 * These target the "I have a specific job to do" half of the search demand,
 * which converts better than the format queries and is far less contested.
 */
export interface UseCase {
  slug: string;
  title: string;
  h1: string;
  description: string;
  blurb: string;
  intro: string;
  sections: { h2: string; html: string }[];
  faq: { q: string; a: string }[];
}

const NEWSLETTER: UseCase = {
  slug: 'newsletters',
  title: 'Add to Calendar Links for Newsletters',
  h1: 'Add to calendar in a newsletter',
  description:
    'Paste add to calendar links into Substack, Beehiiv, Mailchimp, Kit or HubSpot. Email-safe HTML snippet, no JavaScript widget, with the steps for each platform.',
  blurb: 'What survives email clients, and what gets stripped out.',
  intro:
    'Email is the highest-value place for an add to calendar link and the most restrictive. Every fancy widget you find is JavaScript, and every email client strips JavaScript. What is left is plain links, which is enough if you build them properly. Generate the links once, paste the HTML snippet, and send a test to Gmail and Outlook before the real campaign goes out.',
  sections: [
    {
      h2: 'Use the HTML snippet, not the widget',
      html: `<p>Gmail, Outlook and Apple Mail all remove <code>&lt;script&gt;</code> tags before rendering. A dropdown widget therefore shows up as nothing at all, or as a bare unstyled div. The <a href="/embed/">embed widget</a> belongs on a website or a Substack <em>web</em> page, not inside the email itself. In the message, use the HTML snippet: anchor tags with inline styles, which is the only styling email clients agree on.</p>
<p>One line, five links, no dependencies:</p>
<pre><code>&lt;div style="font-family:Arial,sans-serif;font-size:14px;"&gt;
  &lt;strong&gt;Add to calendar:&lt;/strong&gt;
  &lt;a href="https://calendar.google.com/..."&gt;Google&lt;/a&gt;
  &lt;a href="https://outlook.live.com/..."&gt;Outlook&lt;/a&gt;
  ...
&lt;/div&gt;</code></pre>
<p>Build that snippet in the <a href="/#generator">generator</a>. It fills in Google, Outlook.com, Outlook 365, Yahoo and a hosted <code>.ics</code> file, already encoded.</p>`,
    },
    {
      h2: 'Four steps from event to inbox',
      html: `<ol>
<li><strong>Generate the links.</strong> Enter the title, the wall-clock time and the event timezone in the <a href="/#generator">generator</a>. Copy the HTML snippet, not the JavaScript widget.</li>
<li><strong>Paste as HTML.</strong> Use a code, HTML or source-mode block in your newsletter tool. A visual text block often rewrites the URLs or strips the inline styles.</li>
<li><strong>Turn tracking off on these links</strong> if the platform wraps clicks. A rewritten calendar URL is the most common reason a test event opens a blank page.</li>
<li><strong>Send a seed test</strong> to Gmail, Outlook.com and a Microsoft 365 inbox. Click each calendar option and confirm the hour matches what you typed.</li>
</ol>`,
    },
    {
      h2: 'Where to put it',
      html: `<p>Directly under the confirmation sentence, not in the footer. The moment someone reads "you are registered" is the moment they will act, and every scroll between that sentence and the link costs you attendance.</p>
<p>In a reminder email a day before, put it at the very top. People opening that email have already forgotten whether they added it.</p>`,
    },
    {
      h2: 'Per-platform notes',
      html: `<ul>
<li><strong>Substack.</strong> In the post editor, add a Button or a text link for one destination, or paste the HTML snippet through a custom HTML / embed block if your publication has one. Substack's email renderer strips scripts, so do not paste the widget into the email. For a web post, the widget is fine. If you only have room for one URL, use the shareable event page so the reader picks their own calendar.</li>
<li><strong>Beehiiv.</strong> Use an HTML block. Paste the snippet, then send a test: Beehiiv click tracking can wrap links, and some calendar apps refuse to follow that redirect. Exclude these URLs from tracking when the option is there.</li>
<li><strong>Mailchimp.</strong> Paste into a Code block, not a Text block. The text editor rewrites inline styles.</li>
<li><strong>Kit (ConvertKit).</strong> Add an HTML block, or switch a text block to source mode if your template allows it. Check the preview for appended UTM parameters; if Kit rewrites the calendar URL, turn tracking off for those links.</li>
<li><strong>HubSpot.</strong> Use a Rich text module in source mode.</li>
<li><strong>Brevo.</strong> Use the HTML widget. Turn off link tracking on these links, or Brevo wraps them in a redirect that some calendar apps refuse to follow.</li>
<li><strong>Klaviyo.</strong> Works in a Text block, but check the preview: Klaviyo sometimes appends UTM parameters that break the calendar URL. Add the links to the tracking exclusion list.</li>
</ul>
<p>The link-wrapping issue is the one to watch across all of them. If your test event lands in the calendar with a title like "Click here to continue", the platform rewrote the URL.</p>
<p>Platform-specific steps: <a href="/for/substack/">Substack</a>, <a href="/for/beehiiv/">Beehiiv</a>, <a href="/for/mailchimp/">Mailchimp</a>, <a href="/for/hubspot/">HubSpot</a> and <a href="/for/notion/">Notion</a>. Readers on Microsoft accounts need the right Outlook host. The <a href="/how-to/outlook/">Outlook guide</a> covers Outlook.com versus Outlook 365, and the <a href="/how-to/ics-file/">.ics guide</a> covers the file that desktop Outlook and Apple Calendar open natively.</p>`,
    },
    {
      h2: 'Measuring whether it worked',
      html: `<p>Your email platform will tell you the link was clicked. It cannot tell you the event was actually saved, and it cannot tell you which calendar people use, which is genuinely useful for deciding what to put first next time.</p>
<p>Switching on click counting routes the links through this tool first and gives you a per-calendar breakdown, with no cookie and no consent banner. If most of your list turns out to be on Outlook work accounts, that changes what your button order should be.</p>`,
    },
  ],
  faq: [
    {
      q: 'Will an .ics attachment work instead?',
      a: 'It works, but attachments hurt deliverability and mobile clients handle them unevenly. A link to a hosted .ics file gets you the same result without the spam-filter risk.',
    },
    {
      q: 'How many calendar options should I show?',
      a: 'Three covers almost everyone: Google, Outlook and .ics for the rest. Five is fine in a footer, less so mid-email. For work audiences, put Outlook 365 first and keep a second Outlook.com link.',
    },
    {
      q: 'Do the links work in the plain text version?',
      a: 'Yes, but they are long. Use the short shareable event page URL there instead, so the visitor picks their calendar on a page.',
    },
    {
      q: 'Can I paste the embed widget into Substack or Beehiiv?',
      a: 'Not into the email. Those clients strip JavaScript. Use the HTML snippet in the message. The widget is for a website, a landing page, or the web version of a post.',
    },
    {
      q: 'Why did my test click open a blank calendar?',
      a: 'Usually the newsletter platform wrapped the URL for click tracking, or an Outlook.com reader opened an outlook.office.com link. Send an untracked link, and offer both Outlook hosts plus the .ics file.',
    },
  ],
};

const WEBINARS: UseCase = {
  slug: 'webinars',
  title: 'Add to calendar links for webinars and online events',
  h1: 'Add to calendar for webinars',
  description:
    'How add to calendar links raise webinar show-up rates, where to place them in the registration flow, and what to put in the event description.',
  blurb: 'Where to place the link so registrants actually attend.',
  intro:
    'Webinar registration is easy and attendance is hard. The gap between the two is mostly a memory problem, and a calendar entry is the cheapest fix available: it puts your event in the one place people check before deciding what to do next.',
  sections: [
    {
      h2: 'Three places the link belongs',
      html: `<ol>
<li><strong>The confirmation page.</strong> Right after the form, while the intent is still fresh. This is the highest-converting placement by a wide margin.</li>
<li><strong>The confirmation email.</strong> For the people who registered on their phone and will attend from a laptop.</li>
<li><strong>The reminder email.</strong> Twenty-four hours before, at the top. Some registrants never added it, and this is the last useful moment.</li>
</ol>`,
    },
    {
      h2: 'Put the join link in the location field',
      html: `<p>Not in the description, in the <code>location</code> field. Calendar apps surface the location on the event card and in mobile notifications, so at start time the attendee taps a notification and is in the room. If the join URL is buried in the description, they have to open the event and hunt for it, and some of them will not bother.</p>`,
    },
    {
      h2: 'Write the description for the moment it is read',
      html: `<p>The description gets read once, thirty seconds before the event, by someone deciding whether to show up. So lead with what they get, not with logistics:</p>
<pre><code>What you will walk away with: a working pricing model for
your own product, plus the spreadsheet we build live.

Join: https://meet.example.com/abc
Cannot make it? The recording goes out to everyone
who registered.</code></pre>
<p>Mentioning the recording is counterintuitive but works. People who know they can catch up later register more readily, and a decent share still turn up live.</p>`,
    },
    {
      h2: 'Recurring series',
      html: `<p>For a weekly series, generate one recurring event rather than a link per session. Google takes a recurrence rule directly, and the <code>.ics</code> file carries an RRULE for everything else. One click, the whole series in the calendar, and you are not sending five emails.</p>`,
    },
    {
      h2: 'What to expect',
      html: `<p>Vendor case studies claim large lifts here and are worth treating with suspicion, since the tool provider is rarely a neutral party. What holds up is the mechanism: attendance depends on remembering, and a calendar entry with a working join link removes the two most common failure points. Measure it yourself with click counting on and off across two comparable events, and you will have a number you can trust.</p>`,
    },
  ],
  faq: [
    {
      q: 'Should I use my webinar platform\'s built-in calendar link?',
      a: 'If it supports the calendars your audience uses and gets timezones right, yes. Test it first: platform-generated links are a common source of the Google Calendar GMT+00:00 bug.',
    },
    {
      q: 'What timezone should I generate the link in?',
      a: 'The event\'s own timezone, the one you advertised. Every provider then converts it to each attendee\'s local time.',
    },
    {
      q: 'Can I add the event to attendees\' calendars automatically?',
      a: 'Only with calendar write access through their account, which means an OAuth flow. For a registration form, a link is the realistic option, and people prefer being asked.',
    },
  ],
};

const SIGNATURE: UseCase = {
  slug: 'email-signature',
  title: 'Add a booking or event link to your email signature',
  h1: 'Add to calendar in an email signature',
  description:
    'How to put an add to calendar link in your email signature for a recurring event, office hours or a launch date.',
  blurb: 'For office hours, launch dates and recurring sessions.',
  intro:
    'An email signature is quiet, permanent advertising that every recipient sees. For anyone running a recurring public session, it is a free channel that most people leave empty.',
  sections: [
    {
      h2: 'What works in a signature',
      html: `<p>One link, one line, no images. Signature editors in Gmail and Outlook strip most markup, and an image-based button will be blocked by default in half of the clients that receive it.</p>
<pre><code>Weekly office hours, Thursdays 15:00 CET → Add to calendar</code></pre>
<p>Point it at the shareable event page rather than a specific provider. The recipient picks their own calendar on the page, and you only have one URL to maintain.</p>`,
    },
    {
      h2: 'Use a recurring event',
      html: `<p>A signature link outlives any single date. Generate it as a recurring event with no end, and it stays correct indefinitely. A link to a fixed date is stale the day after and quietly makes you look inattentive.</p>`,
    },
    {
      h2: 'Adding it in Gmail and Outlook',
      html: `<ul>
<li><strong>Gmail.</strong> Settings, See all settings, Signature. Type the text, select it, then use the link button. Pasting raw HTML does not work here.</li>
<li><strong>Outlook on the web.</strong> Settings, Mail, Compose and reply. Same approach.</li>
<li><strong>Outlook desktop.</strong> The signature editor accepts pasted HTML, so you can paste the snippet directly.</li>
<li><strong>Apple Mail.</strong> Paste into the signature box with formatting kept, then untick "Always match my default message font".</li>
</ul>`,
    },
  ],
  faq: [
    {
      q: 'Will a calendar link in my signature trip spam filters?',
      a: 'A single plain link to a normal domain does not. Tracking redirects through an unfamiliar shortener sometimes do, which is one more reason to use your own domain.',
    },
    {
      q: 'Can I see how many people click it?',
      a: 'Yes, switch on click counting when you generate the link. You get a per-calendar count without any cookie.',
    },
  ],
};

const WORDPRESS: UseCase = {
  slug: 'wordpress',
  title: 'Add an "Add to calendar" button to WordPress without a plugin',
  h1: 'Add to calendar button in WordPress',
  description:
    'Paste an add to calendar button into WordPress with a Custom HTML block, no plugin and no database table.',
  blurb: 'A Custom HTML block, no plugin, no bloat.',
  intro:
    'Most WordPress calendar plugins install a database table, a settings page and a script bundle to do something that is a link. If you have one event, or a handful, you do not need any of that.',
  sections: [
    {
      h2: 'The Custom HTML block',
      html: `<p>In the block editor, add a <strong>Custom HTML</strong> block and paste the widget snippet:</p>
<pre><code>&lt;div data-add-to-calendar
     data-title="Q4 product webinar"
     data-start="2026-09-10T14:00"
     data-end="2026-09-10T15:00"
     data-timezone="Europe/Brussels"
     data-location="https://meet.example.com/abc"&gt;&lt;/div&gt;
&lt;script src="https://makecalendarlink.com/embed.js" async defer&gt;&lt;/script&gt;</code></pre>
<p>That is the whole integration. The widget renders inside a shadow root, so your theme's CSS cannot break it and it cannot break your theme.</p>`,
    },
    {
      h2: 'Styling it to match your theme',
      html: `<p>The widget reads a handful of CSS custom properties, so you can restyle it from your theme without touching the script:</p>
<pre><code>[data-add-to-calendar] {
  --atc-bg: #111827;
  --atc-color: #ffffff;
  --atc-border: #111827;
  --atc-radius: 999px;
  --atc-accent: #6366f1;
}</code></pre>`,
    },
    {
      h2: 'Classic editor and page builders',
      html: `<ul>
<li><strong>Classic editor.</strong> Switch to the Text tab and paste there. The Visual tab strips the data attributes.</li>
<li><strong>Elementor.</strong> Use an HTML widget.</li>
<li><strong>Divi.</strong> Use a Code module.</li>
<li><strong>Bricks.</strong> Use a Code element with execution enabled.</li>
</ul>`,
    },
    {
      h2: 'If you would rather have no JavaScript',
      html: `<p>Use the plain HTML snippet instead of the widget. Five styled links, zero script, works everywhere, and it costs you the dropdown. On a page with a single event that is often the better trade.</p>`,
    },
  ],
  faq: [
    {
      q: 'Does the script slow my site down?',
      a: 'It is a few kilobytes gzipped, loaded async, with no dependencies. It will not show up in your Core Web Vitals.',
    },
    {
      q: 'Can I self-host the script?',
      a: 'Yes. Copy embed.js into your theme directory and point the src at it. It has no runtime dependency on the hosted site unless you switch on click counting.',
    },
    {
      q: 'Will it work with a caching plugin?',
      a: 'Yes. Everything is static and the links are built in the browser, so there is nothing for a page cache to get wrong.',
    },
  ],
};

const SUBSTACK: UseCase = {
  slug: 'substack',
  title: 'Add to Calendar Links for Substack Posts and Emails',
  h1: 'Add to calendar in Substack',
  description:
    'Put add to calendar links in a Substack post or email. Use the HTML snippet in the email, the widget on the web post, and a share page when you only have one URL.',
  blurb: 'Email strips scripts. Here is what to paste in a Substack post.',
  intro:
    'Substack publishes twice: once as an email, once as a web post. The email renderer strips JavaScript, so an add to calendar widget never appears in the inbox. The web post can run the widget. Plan for both, and generate the links once in the <a href="/#generator">generator</a>.',
  sections: [
    {
      h2: 'What to put in the email',
      html: `<p>Use plain links. In the post editor, add a Button for a single destination, or paste the HTML snippet if your publication can insert custom HTML. If you only have room for one URL, use the shareable event page: the reader picks Google, Outlook or Apple Calendar on that page.</p>
<p>Do not paste the <a href="/embed/">embed widget</a> into the email. Substack will strip the script and the reader sees nothing useful.</p>`,
    },
    {
      h2: 'What to put on the web post',
      html: `<p>The public web version of a Substack post can load JavaScript. Paste the widget snippet into an embed or HTML block if you have one, or keep the same HTML links you used in the email. Consistency helps: a reader who opens the post later still finds the same event.</p>
<pre><code>&lt;div data-add-to-calendar
     data-title="Live recording"
     data-start="2026-09-10T18:00"
     data-end="2026-09-10T19:00"
     data-timezone="America/New_York"&gt;&lt;/div&gt;
&lt;script src="https://makecalendarlink.com/embed.js" async defer&gt;&lt;/script&gt;</code></pre>`,
    },
    {
      h2: 'A practical event example',
      html: `<p>A paid-subscriber live session, Thursday 18:00 New York time, with the Zoom URL in the location field. Generate the links, put the share page URL on the Button in the email, and paste the HTML snippet under "You are in" on the web post. Send yourself a test and open it in Gmail on a phone.</p>`,
    },
    {
      h2: 'Where the link belongs',
      html: `<p>Directly under the line that confirms the reader is registered or invited. In a reminder post the day before, put it at the top. The <a href="/for/newsletters/">newsletter guide</a> covers placement and click-tracking traps that apply to every email tool, Substack included.</p>`,
    },
  ],
  faq: [
    {
      q: 'Can Substack run the add to calendar widget in email?',
      a: 'No. Email clients, including Substack delivery, strip scripts. Use links in the email and the widget only on the web post.',
    },
    {
      q: 'What if I can only add one button?',
      a: 'Point it at the shareable event page from the generator. The reader chooses their own calendar there.',
    },
    {
      q: 'Should I attach an .ics file?',
      a: 'Prefer a hosted .ics link. Attachments are awkward in Substack email and some mobile clients hide them. See the <a href="/how-to/ics-file/">.ics guide</a>.',
    },
  ],
};

const MAILCHIMP: UseCase = {
  slug: 'mailchimp',
  title: 'Add to Calendar Links in Mailchimp Campaigns',
  h1: 'Add to calendar in Mailchimp',
  description:
    'Paste add to calendar links into a Mailchimp Code block, keep click tracking from rewriting the URLs, and test in Gmail and Outlook before you send.',
  blurb: 'Use a Code block, not a Text block, and watch click tracking.',
  intro:
    'Mailchimp is still where a lot of event email goes out. The calendar links themselves are ordinary URLs. What breaks them is the editor rewriting markup, or click tracking wrapping the destination. Generate the snippet first, then paste it as code.',
  sections: [
    {
      h2: 'Paste into a Code block',
      html: `<p>In the Mailchimp editor, add a <strong>Code</strong> block and paste the HTML snippet from the <a href="/#generator">generator</a>. A Text block rewrites inline styles and sometimes the URLs. Preview is not enough: send a test to a real inbox.</p>
<pre><code>&lt;div style="font-family:Arial,sans-serif;font-size:14px;"&gt;
  &lt;strong&gt;Add to calendar:&lt;/strong&gt;
  &lt;a href="https://calendar.google.com/..."&gt;Google&lt;/a&gt;
  &lt;a href="https://outlook.live.com/..."&gt;Outlook&lt;/a&gt;
  &lt;a href="https://makecalendarlink.com/api/ics?e=..."&gt;Apple / .ics&lt;/a&gt;
&lt;/div&gt;</code></pre>`,
    },
    {
      h2: 'Click tracking',
      html: `<p>Mailchimp can wrap links for click reports. Most calendar apps follow a normal redirect, but a wrapped URL is harder to debug when a test event opens a blank page. If a test click fails, turn tracking off for that campaign or paste untracked URLs and rely on MakeCalendarLink click counting instead.</p>`,
    },
    {
      h2: 'Worked example: a product webinar',
      html: `<p>Title, 10 September 14:00 Brussels time, Zoom URL in the location. Generate the links, paste the Code block under the registration confirmation, and send seeds to Gmail, Outlook.com and a Microsoft 365 mailbox. Confirm each calendar saves 14:00 Brussels, not UTC. The <a href="/how-to/google-calendar/">Google Calendar guide</a> explains the GMT+00:00 trap if you built the URL by hand.</p>`,
    },
    {
      h2: 'Outlook readers on a Mailchimp list',
      html: `<p>Offer both Outlook.com and Outlook 365, plus the <code>.ics</code> file. A Mailchimp audience is rarely all one Microsoft account type. See the <a href="/how-to/outlook/">Outlook guide</a> and the <a href="/for/newsletters/">newsletter overview</a>.</p>`,
    },
  ],
  faq: [
    {
      q: 'Why did Mailchimp strip my button styles?',
      a: 'The snippet was pasted into a Text block. Use a Code block so the inline styles survive.',
    },
    {
      q: 'Can I use the JavaScript widget in Mailchimp?',
      a: 'No. Campaign email strips scripts. Use the HTML snippet. The widget belongs on a landing page.',
    },
    {
      q: 'How do I know which calendar my list uses?',
      a: 'Turn on click counting when you generate the links. You get a per-calendar count with no cookie.',
    },
  ],
};

const BEEHIIV: UseCase = {
  slug: 'beehiiv',
  title: 'Add to Calendar Links in Beehiiv Newsletters',
  h1: 'Add to calendar in Beehiiv',
  description:
    'Add working add to calendar links to a Beehiiv post with an HTML block. Keep click tracking from wrapping the calendar URLs, and test the email before you publish.',
  blurb: 'An HTML block, then a test send so tracking does not wrap the URLs.',
  intro:
    'Beehiiv posts go out as email and as a web page. The email cannot run a calendar widget. An HTML block with plain links can. Generate the snippet, paste it, and send a test before the issue goes to the full list.',
  sections: [
    {
      h2: 'Use an HTML block',
      html: `<p>In the Beehiiv editor, insert an HTML block and paste the snippet from the <a href="/#generator">generator</a>. Keep the inline styles. Do not paste <code>embed.js</code> into the email issue.</p>
<p>On the web version of the post you can use the <a href="/embed/">embed widget</a> if you want a single button. The email still needs the HTML links.</p>`,
    },
    {
      h2: 'Click tracking can wrap calendar URLs',
      html: `<p>Beehiiv click tracking rewrites links so opens and clicks can be counted. Some calendar apps refuse that redirect, and the reader lands on a blank page. After you paste the snippet, send a test and click Google, Outlook and the <code>.ics</code> link. If a calendar fails, exclude those URLs from tracking or turn tracking off for the issue.</p>`,
    },
    {
      h2: 'Worked example: a weekly live show',
      html: `<p>A recurring Thursday show is one event with a weekly repeat, not twelve separate issues. Generate a recurring link, put the HTML snippet in the confirmation and in the reminder, and keep the join URL in the location field. Recurrence lands in Google Calendar and in the <code>.ics</code> file. Outlook.com and Yahoo add only the first occurrence, which the generator notes on the preview.</p>`,
    },
    {
      h2: 'Related guides',
      html: `<p>Placement and inbox testing are covered in the <a href="/for/newsletters/">newsletter guide</a>. File import steps are in the <a href="/how-to/ics-file/">.ics guide</a>. If you also publish on Substack, see <a href="/for/substack/">Substack</a>.</p>`,
    },
  ],
  faq: [
    {
      q: 'Does Beehiiv support the add to calendar widget in email?',
      a: 'No. Use the HTML snippet in the email. The widget is for a website or the web version of a post.',
    },
    {
      q: 'Why did my Beehiiv test open a blank calendar?',
      a: 'Usually click tracking wrapped the URL, or an Outlook.com reader opened an Outlook 365 link. Send an untracked test and offer both Outlook hosts plus the .ics file.',
    },
    {
      q: 'Can I use one link for every calendar?',
      a: 'Yes. The shareable event page lets the reader pick Google, Outlook, Yahoo or Apple Calendar.',
    },
  ],
};

const HUBSPOT: UseCase = {
  slug: 'hubspot',
  title: 'Add to Calendar Links in HubSpot Marketing Emails',
  h1: 'Add to calendar in HubSpot',
  description:
    'Paste add to calendar links into a HubSpot marketing email with a rich text module in source mode. Avoid tracking rewrites and test Outlook 365 inboxes.',
  blurb: 'Source mode in a rich text module, then a seed test to Outlook 365.',
  intro:
    'HubSpot marketing email is where B2B webinars and customer events usually go out. Those readers are often on Microsoft 365, so the Outlook work-account link and the <code>.ics</code> file matter as much as Google. Build the links once, paste them as HTML, and test a real 365 inbox.',
  sections: [
    {
      h2: 'Paste in source mode',
      html: `<p>Add a rich text module, switch to source mode, and paste the HTML snippet from the <a href="/#generator">generator</a>. The visual editor can rewrite URLs or drop inline styles. Save, preview, then send a test.</p>
<p>HubSpot workflows and one-to-one sales emails follow the same rule: plain links, no widget. The <a href="/embed/">embed widget</a> belongs on the landing page or thank-you page after the form.</p>`,
    },
    {
      h2: 'Landing page plus email',
      html: `<p>On the HubSpot landing page, the widget is the better control: one button, a calendar picker, no five-link row. After the form submit, the thank-you page and the confirmation email should both offer the calendar add. Put the join URL in the location field so it shows up in the calendar notification.</p>`,
    },
    {
      h2: 'Worked example: a customer webinar',
      html: `<p>Event on Outlook 365 calendars, 15:00 London time, Teams link as the location. Generate the links, put Outlook 365 first in the snippet for this audience, and keep Outlook.com and <code>.ics</code> for everyone else. Read the <a href="/how-to/office-365/">Office 365 guide</a> if a test click asks the reader to create a personal Microsoft account.</p>`,
    },
    {
      h2: 'Tracking and personalisation',
      html: `<p>HubSpot tracking can append parameters. Calendar URLs are picky. If a test event fails, exclude those links from tracking. Do not put personalisation tokens inside the calendar URL itself: a missing first name can break the query string.</p>
<p>See also the <a href="/for/newsletters/">newsletter guide</a> and <a href="/for/mailchimp/">Mailchimp</a> if you run both tools.</p>`,
    },
  ],
  faq: [
    {
      q: 'Can I embed the widget in a HubSpot email?',
      a: 'No. Marketing email strips JavaScript. Use the HTML snippet in the email and the widget on the landing page.',
    },
    {
      q: 'Which Outlook link should a B2B HubSpot list get?',
      a: 'Put Outlook 365 first, keep Outlook.com second, and always include the .ics file for desktop Outlook.',
    },
    {
      q: 'Can HubSpot meetings replace these links?',
      a: 'A meetings link books a slot. An add to calendar link puts a known event, such as a webinar, into the reader\'s own calendar. They solve different jobs.',
    },
  ],
};

const NOTION: UseCase = {
  slug: 'notion',
  title: 'Add to Calendar Links in Notion Pages and Databases',
  h1: 'Add to calendar in Notion',
  description:
    'Put add to calendar links on a Notion page, in a database, or in a public Notion site. Markdown links, a share page, and when the embed widget can run.',
  blurb: 'Markdown links on a page, a share URL in a database, widget on a public site.',
  intro:
    'Notion is where a lot of event pages, course hubs and internal runbooks live. A calendar add belongs next to the date, not buried in a toggle. Generate the links, then paste Markdown or a share URL. Public Notion sites can also load the widget if you embed HTML.',
  sections: [
    {
      h2: 'Paste Markdown links',
      html: `<p>In the generator, open the Markdown tab and copy the list. Paste it onto the Notion page under the event time. Notion turns each line into a link. This works in the Notion app and on a published page, and it does not need JavaScript.</p>
<pre><code>[Google Calendar](https://calendar.google.com/...)
[Outlook.com](https://outlook.live.com/...)
[Outlook 365](https://outlook.office.com/...)
[Apple / .ics](https://makecalendarlink.com/api/ics?e=...)</code></pre>`,
    },
    {
      h2: 'One URL in a database',
      html: `<p>If the event lives in a Notion database, add a URL property and store the shareable event page. Anyone opening the row gets a page where they pick their calendar. That is easier to maintain than five URL properties.</p>`,
    },
    {
      h2: 'Public Notion sites and embeds',
      html: `<p>A published Notion site can include an embed. If the embed accepts HTML, the <a href="/embed/">widget</a> works. If it only accepts a URL, point the embed at the shareable event page. Do not rely on a script running inside a locked-down embed iframe.</p>`,
    },
    {
      h2: 'Worked example: a course cohort kickoff',
      html: `<p>Kickoff on 3 March, 17:00 Brussels time, Notion page as the event URL. Generate the links, paste the Markdown list on the cohort home page, and put the share URL in the calendar database. Students on Apple Calendar use the <code>.ics</code> link. Import steps are in the <a href="/how-to/ics-file/">.ics guide</a>.</p>`,
    },
  ],
  faq: [
    {
      q: 'Can Notion Calendar replace an add to calendar link?',
      a: 'Notion Calendar helps the person who already lives in Notion. Guests, customers and students still need a link that opens Google, Outlook or Apple Calendar.',
    },
    {
      q: 'Do the links work on a public Notion page?',
      a: 'Yes. They are ordinary URLs. Test the published page, not only the editor preview.',
    },
    {
      q: 'Should I embed Google Calendar instead?',
      a: 'An embedded calendar shows your calendar. An add to calendar link copies one event into the visitor\'s calendar, which is what gets them to show up.',
    },
  ],
};

export const USE_CASES: UseCase[] = [
  NEWSLETTER,
  WEBINARS,
  SIGNATURE,
  WORDPRESS,
  SUBSTACK,
  MAILCHIMP,
  BEEHIIV,
  HUBSPOT,
  NOTION,
];

export const useCaseBySlug = (slug: string) => USE_CASES.find((u) => u.slug === slug);
