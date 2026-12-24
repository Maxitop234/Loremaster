// Shared image plane, layer choices and marker forms. Hosts supply their own controls.
$(".atlas").insertAdjacentHTML("afterbegin",`<div class="sea" hidden><img class="chart" alt="Islands of the Glass Sea"><svg class="route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M18 24Q15 35 27 42T36 55C45 75 44 46 59 54" vector-effect="non-scaling-stroke"/></svg>
</div>
<div id="cursor" hidden></div>
<section class="popover" aria-labelledby="pin-title" hidden>
  <button class="icon" aria-label="Close marker"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12m0-12L6 18"/></svg></button>
  <img alt="" hidden>
  <div class="row" id="pin-info"></div>
  <h2 id="pin-title"></h2>
  <button class="primary" id="open-entry"></button>
  <div class="between">
    <button class="quiet" id="move"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4m12-8 4 4-4 4"/></svg>Move</button>
    <button class="danger" id="remove"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/></svg>Remove from map</button>
  </div>
</section>
`);
$("#layer-slot").outerHTML = `  <div class="row" id="layers" role="group" aria-label="Map layers">
    <strong class="row"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5"/></svg>Map layers</strong>
    <label><input type="checkbox" data-layer="town" checked>Ports</label>
    <label><input type="checkbox" data-layer="wild" checked>Landmarks</label>
    <label><input type="checkbox" data-layer="route" checked>Fleet route</label>
  </div>
`;
document.body.insertAdjacentHTML("beforeend",String.raw`<dialog id="marker-form" class="pin-dialog" aria-labelledby="form-title">
  <button class="icon" aria-label="Close" commandfor="marker-form" command="request-close"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12m0-12L6 18"/></svg></button>
  <h2 id="form-title">Add marker</h2>
  <form autocomplete="off">
    <div class="row" id="mode">
      <button type="button" aria-pressed="true">Create new</button>
      <button type="button" aria-pressed="false">Link existing</button>
    </div>
    <div id="new-entry">
      <label>Name<input name="title" required pattern=".*\S.*" maxlength="70" placeholder="Entity name" autofocus></label>
      <label>Kind<span class="select"><select name="kind"></select><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></span></label>
    </div>
    <div id="link-entry" hidden>
      <label>Find an entity<input type="search" placeholder="Search by name or kind" aria-controls="results"></label>
      <div id="results"></div>
    </div>
    <label>Layer<span class="select"><select name="layer"></select><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></span></label>
    <div class="row">
      <button class="primary">Save marker</button>
      <button type="button" class="outline">Cancel</button>
    </div>
  </form>
</dialog>
<dialog id="confirm" class="pin-dialog" aria-labelledby="confirm-title">
  <h2 id="confirm-title"></h2>
  <p></p>
  <div class="row">
    <button class="primary"></button>
    <button class="outline" autofocus>Cancel</button>
  </div>
</dialog>
`);
