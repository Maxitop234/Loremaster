// Both shells need the same controls and dialogs before interface.js binds them.
document.querySelector("[data-welcome]").insertAdjacentHTML("beforeend", `
<div class="winter-cover">
<svg aria-hidden="true" viewBox="0 0 1440 260" preserveAspectRatio="xMidYMid slice">
  <circle cx="980" cy="105" r="64" fill="var(--surface)"/>
  <g fill="var(--accent)">
    <path opacity=".12" d="M0 130 170 66 286 121 350 99 510 168 698 90 766 120 830 98 960 158 1160 72 1240 102 1440 38V260H0Z"/>
    <path opacity=".2" d="M0 66Q170 92 328 162T712 184Q886 117 1070 158T1440 106V260H0Z"/>
    <path opacity=".36" d="M0 128Q240 146 510 220T1060 194Q1230 128 1440 94V260H0Z"/>
    <path opacity=".6" d="M0 174Q158 148 460 226T1100 232Q1320 184 1440 192V260H0Z"/>
  </g>
</svg>
</div>
<section class="welcome">
<div class="between">
<h1>The Long Winter</h1>
<input type="file" accept="image/*" hidden>
<button class="outline" id="choose-cover"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 4h18v16H3ZM3 17l6-6 5 5 3-3 4 4M16 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0"/></svg><span>Add a cover</span></button>
</div>
<label>Premise (optional)
<input type="text" placeholder="What makes this world different?" autocomplete="off"></label>
<h2>Start your first page</h2>
<div class="starters">
<button data-create data-kind="Character">Someone</button>
<button data-create data-kind="Location">Somewhere</button>
<button data-create data-kind="Faction">A group</button>
<button data-create data-kind="Event">Something that happened</button>
</div>
<button class="quiet" id="blank-page"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 3h9l5 5v13H5ZM14 3v5h5"/></svg>Start with a blank page</button>
</section>
`);
document.body.insertAdjacentHTML("beforeend", `
<dialog id="peek" aria-labelledby="peek-title">
<button class="icon" aria-label="Close" data-close><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12m0-12L6 18"/></svg></button>
<div></div>
</dialog>
<dialog id="create" aria-label="Create entity">
<button class="icon" aria-label="Close" data-close><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12m0-12L6 18"/></svg></button>
<h2>Create entity</h2>
<p class="muted" id="create-origin" hidden></p>
<form>
<label>Name<input required maxlength="70" name="title" autofocus placeholder="Entity name"></label>
<label>Kind<select name="kind" required aria-describedby="kind-error"><option value="">Choose a kind</option><option>Character</option><option>Location</option><option>Faction</option><option>Event</option><option>Item</option><option>Custom</option><option>Species</option><option>System</option></select></label>
<p id="kind-error" role="alert" hidden>Choose a kind to create this entity.</p>
<div class="row">
<button class="primary">Create entity</button>
<button type="button" class="outline" data-close>Cancel</button>
</div>
</form>
</dialog>
<div role="status" class="toast" hidden></div>
`);
