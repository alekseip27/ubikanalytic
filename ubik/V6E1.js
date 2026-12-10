let intervalIds;
function retryClickingSearchBar() {
    if (token.length === 40) {
	initializeSourceInstructions()
    clearInterval(intervalIds);
    }}

intervalIds = setInterval(retryClickingSearchBar, 1000);



const DEFAULT_SOURCE_DETAILS = {
    source: "OTHER",
    event_prefix: "other",
    venue_prefix: "other",
    url: ""
};

let sourceInstructionsMap = new Map();

// Sources recognised by the typed ID prefix instead of the URL (OPEN links point to venue sites).
// To add an OPEN event/venue, type the ID with "opd-" in front.
const PREFIX_MATCH_SOURCES = new Set(['open', 'opendate']);
let sourcePrefixTokens = [];

function isPrefixMatchSource(details) {
    return PREFIX_MATCH_SOURCES.has(String((details && details.source) || '').trim().toLowerCase());
}

// Adds the source prefix to a typed ID. For OPEN, an ID typed with "opd-" already
// keeps a single prefix (normalised to lower case) instead of becoming "opd-opd-...".
function addPrefix(details, prefix, id) {
    if (isPrefixMatchSource(details)) {
        const p = String(prefix || '');
        const v = String(id || '');
        return v.toLowerCase().startsWith(p.toLowerCase()) ? p + v.slice(p.length) : p + v;
    }
    return prefix + id;
}

async function initializeSourceInstructions() {
    try {
        const response = await fetch('https://ubik.wiki/api/source-instructions/?limit=100', {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) {
            throw new Error(`Network response was not ok: ${response.statusText}`);
        }

        const data = await response.json();
        const results = data.results || [];

        sourceInstructionsMap = new Map();
        sourcePrefixTokens = [];


        const prefixEventSelect = document.getElementById('prefix-event');
        const venuePrefixSelect = document.getElementById('venueprefixsearch');


       // Create and append default option for event prefix select
const eventDefaultOption = document.createElement('option');
eventDefaultOption.value = '';
eventDefaultOption.text = 'Prefix';
prefixEventSelect.appendChild(eventDefaultOption);

// Create and append default option for venue prefix select
const venueDefaultOption = document.createElement('option');
venueDefaultOption.value = '';
venueDefaultOption.text = 'Prefix';
venuePrefixSelect.appendChild(venueDefaultOption);


        const eventPrefixes = new Map();
        const venuePrefixes = new Map();

        results.forEach(record => {
            // OPEN: matched by ID prefix, and listed in both "Prefix" dropdowns
            if (isPrefixMatchSource(record)) {
                const details = {
                    source: record.source,
                    event_prefix: record.event_prefix,
                    venue_prefix: record.venue_prefix
                };
                new Set(
                    [record.event_prefix, record.venue_prefix]
                        .map(p => String(p || '').trim().toLowerCase())
                        .filter(Boolean)
                ).forEach(p => sourcePrefixTokens.push([p, details]));

                if (record.event_prefix) eventPrefixes.set(record.event_prefix, record.source);
                if (record.venue_prefix) venuePrefixes.set(record.venue_prefix, record.source);
                return;
            }

            if (record.contains) {
                const tokens = record.contains.split(',').map(token => token.trim());
                tokens.forEach(token => {
                    sourceInstructionsMap.set(token, {
                        source: record.source,
                        event_prefix: record.event_prefix,
                        venue_prefix: record.venue_prefix
                    });

                    if (record.event_prefix) eventPrefixes.set(record.event_prefix, record.source);
                    if (record.venue_prefix) venuePrefixes.set(record.venue_prefix, record.source);
                });
            }
        });

        // Populate event prefix select with prefix and source
        eventPrefixes.forEach((source, prefix) => {
            const option = document.createElement('option');
            option.value = prefix;
            option.text = `${source} (${prefix})`;
            prefixEventSelect.appendChild(option);
        });

        // Populate venue prefix select with prefix and source
        venuePrefixes.forEach((source, prefix) => {
            const option = document.createElement('option');
            option.value = prefix;
            option.text = `${source} (${prefix})`;
            venuePrefixSelect.appendChild(option);
        });

        console.log(`Loaded ${results.length} source instructions.`);
        document.getElementById('loading').style.display = 'none';
        document.getElementById('Item-Container').style.display = 'flex';
        return true;
    } catch (error) {
        console.error('Error fetching source instructions:', error);
        return false;
    }
}
  // getSourceDetails(url, ...ids) — ids are the typed event/venue IDs; "opd-..." means OPEN
  function getSourceDetails(url, ...ids) {
    url = url || '';

    const idList = ids
      .flat()
      .map(v => String(v ?? '').trim().toLowerCase())
      .filter(Boolean);

    if (idList.length) {
      for (const [prefix, details] of sourcePrefixTokens) {
        if (idList.some(id => id.startsWith(prefix))) {
          return { ...details, url };
        }
      }
    }

    if (sourceInstructionsMap.size === 0) {
      console.log("Source instructions not loaded yet.");
      return { ...DEFAULT_SOURCE_DETAILS, url };
    }

    for (const [token, details] of sourceInstructionsMap) {
      if (url.includes(token)) {
        return { ...details, url };
      }
    }
    return { ...DEFAULT_SOURCE_DETAILS, url };
}






let currentDate = new Date();

// Adjust date to EST timezone
let estOffset = -5 * 60 * 60 * 1000; // EST is UTC-5
let estDate = new Date(currentDate.getTime() + estOffset);

// Get year, month, and day
let year = estDate.getFullYear();
let month = (estDate.getMonth() + 1).toString().padStart(2, '0'); // Months are 0-indexed
let day = estDate.getDate().toString().padStart(2, '0');

// Format date as YYYY-MM-DD
 formattedDate = `${year}-${month}-${day}`;


$('#event_date').datepicker({
  dateFormat: 'yy-mm-dd'
  });



  document.querySelector('#search-buttoneventid').addEventListener("click", () => {

      let eventid = encodeURIComponent(document.querySelector('#prefix-event').value) + encodeURIComponent(document.querySelector('#checkeventid').value)

      var url = "https://ubik.wiki/api/primary-events/?site_event_id__icontains=" + eventid

      fetch(url, {
          method: "GET",
          headers: {
              "Content-type": "application/json; charset=utf-8",
              'Authorization': `Bearer ${token}`,
          },
      })
          .then(function (response) {
              if (response.status === 200) {
                  return response.text(); // This returns a promise with the response text
              } else {
                  throw new Error("Error: " + response.status);
              }
          })
          .then(function (data) {
              let end = JSON.parse(data); // You can access the response text here
              if(end.count>=1){
      $('#search-result').css({ opacity: 1.0 })
      $('#search-result').html('Event ID already exists')
      $('#search-result').css('color', 'red')
              } else {
      $('#search-result').css({ opacity: 1.0 })
      $('#search-result').html('Event ID does not exist')
      $('#search-result').css('color', 'green')
              }
          })
          .catch(function (error) {
              console.error(error);
          });

  })


  document.querySelector('#search-buttonvenueid').addEventListener("click", () => {

      let venueid = encodeURIComponent(document.querySelector('#venueprefixsearch').value) + encodeURIComponent(document.querySelector('#checkvenueid').value)

      var url = "https://ubik.wiki/api/venues/?site_venue_id__iexact=" + venueid

      fetch(url, {
          method: "GET",
          headers: {
              "Content-type": "application/json; charset=utf-8",
              'Authorization': `Bearer ${token}`,

          },
      })
          .then(function (response) {
              if (response.status === 200) {
                  return response.text(); // This returns a promise with the response text
              } else {
                  throw new Error("Error: " + response.status);
              }
          })
          .then(function (data) {
              let end = JSON.parse(data); // You can access the response text here
              if(end.count>=1){
      $('#search-result2').css({ opacity: 1.0 })
      $('#search-result2').html('Venue ID already exists')
      $('#search-result2').css('color', 'red')
              } else {
      $('#search-result2').css({ opacity: 1.0 })
      $('#search-result2').html('Venue ID does not exist')
      $('#search-result2').css('color', 'green')
              }
          })
          .catch(function (error) {
              console.error(error);
          });

  })

  document.addEventListener("input", () => {
  const fld1 = !!document.querySelector("#site_event_id").value
  const fld2 = !!document.querySelector("#site_venue_id").value
  const fld3 = !!document.querySelector("#event_name").value;
  const fld4 = !!document.querySelector("#event_url").value;
  const fld5 = !!document.querySelector("#event_time").value;
  const fld6 = !!document.querySelector("#event_date").value;
  if(!!fld1 && !!fld2 && !!fld3 && !!fld4 && !!fld5 && !!fld6) {
  $("#buyfake").css("display", "none");
  $("#buybtn").css("display", "flex");
  }else {
  $("#buyfake").css("display", "flex");
  $("#buybtn").css("display", "none");
  }
  })

  document.addEventListener("input", () => {
  const fld11 = !!document.querySelector("#venueid").value;
  const fld22 = !!document.querySelector("#venuename").value;
  const fld33 = !!document.querySelector("#venueurl").value;
  const fld44 = !!document.querySelector("#venuecity").value;
  const fld55 = !!document.querySelector("#venuestate").value;
  const fld66 = !!document.querySelector("#venuecountry").value;
  const fld77 = !!document.querySelector("#venuetimezone").value;
  const fld88 = !!document.querySelector("#venuecapacity").value;
  const fld99 = !!document.querySelector("#zipcode").value;
  if(!!fld11 && !!fld22 && !!fld33 && !!fld44 && !!fld55 && !!fld66 && !!fld77 && !!fld88 && !!fld99) {
  $("#buyfake2").css("display", "none");
  $("#buybtn2").css("display", "flex");
  }else {
  $("#buyfake2").css("display", "flex");
  $("#buybtn2").css("display", "none");
  }
  })


  document.querySelector('#venueurl').addEventListener('keyup', (event) => {
  let val = document.querySelector('#venueurl').value
  if(val.includes('etix') && val.includes('/v/')){
  let val1 = 'https://www.etix.com/ticket/v/'
  let vsid = val.split('v/')[1]
  document.querySelector('#venueurl').value = val1 + vsid.split('/')[0]
  }if(val.includes('seetickets') && val.includes('=yes&s=')){

  let val1 = 'https://www.seetickets.us/wafform.aspx?_act=fullsearchv3&v3=yes&s='

  document.querySelector('#venueurl').value = val1 + (val.split('=yes&s=')[1])
  }
  });

  let venueid = document.querySelector('#venueid');
  let venueurl = document.querySelector('#venueurl');


  document.querySelector('#buybtn').addEventListener("click", () => {


  var inputElement = document.getElementById('event_date');
  var inputValue = inputElement.value;
  var formattedValue = inputValue.replace(/\//g, '-');
  inputElement.value = formattedValue;
  let eventurl = document.querySelector('#event_url').value;
  let prefix;
  let venueprefix;
  let source;

  let venueid =  document.querySelector('#site_venue_id').value;
  let eventid =  document.querySelector('#site_event_id').value;

// Typed IDs are passed so an "opd-..." event/venue ID marks the event as OPEN
const details = getSourceDetails(eventurl, eventid, venueid);
source = details.source;
venueprefix = details.venue_prefix
prefix = details.event_prefix

  let eventname = document.querySelector('#event_name').value;
  let eventtime = document.querySelector('#event_time').value;
  let eventdate = document.querySelector('#event_date').value;
  let addedby = document.querySelector('#username').textContent;

  var endpointUrl = "https://ubik.wiki/api/create/primary-events/";

  var params = {
    "site_event_id": addPrefix(details, prefix, eventid),
    "site_venue_id": addPrefix(details, venueprefix, venueid),
    "name": eventname,
    "event_url": eventurl,
    "time": eventtime,
    "date": eventdate,
    "added_by": addedby,
    "date_created": formattedDate,
    "scraper_name": source
  };

  fetch(endpointUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(params)
  })
  .then(response => {

      response.text().then(text => {
          error = text
          document.querySelector('#errortext').textContent = "Error: " + error
        });

    if (response.status === 200 || response.status === 201) {
  document.querySelector('#loading').style.display = "flex";
  document.querySelector('#Item-Container').style.display = "none";
  setTimeout(() => {
  window.location.href = "/add-event";
  }, 2000);

    } else {

  document.querySelector('#loading').style.display = "none";
  document.querySelector('#Item-Container').style.display = "flex";
    document.querySelector('#errortext').style.display = 'flex';

    }
  })
  .then(data => {
    // Handle the response data or error message here
  })
  .catch(error => {

    console.log(error);
    document.querySelector('#loading').style.display = "none";
    document.querySelector('#Item-Container').style.display = "flex";

    document.querySelector('#errortext').style.display = 'flex';

    document.querySelector('#errortext').textContent = error;
  });
  })



  document.querySelector('#buybtn2').addEventListener("click", () => {

  var venueUrl = document.querySelector('#venueurl').value

  // Typed venue ID is passed so an "opd-..." venue ID marks the venue as OPEN
  const details = getSourceDetails(venueUrl, document.querySelector('#venueid').value);
  source2 = details.source;
  venueprefix2 = details.venue_prefix


      venueids = addPrefix(details, venueprefix2, document.querySelector('#venueid').value)

      let venuename = document.querySelector('#venuename').value
      let venueurl = document.querySelector('#venueurl').value
      let venuecity = document.querySelector('#venuecity').value
      let venuestate = document.querySelector('#venuestate').value
      let venuecountry = document.querySelector('#venuecountry').value
      let venuetimezone = document.querySelector('#venuetimezone').value
      let venuecapacity = document.querySelector('#venuecapacity').value
      let venuezip = document.querySelector('#zipcode').value
      let stubhuburl = document.querySelector('#stubhuburl').value
      let vividseatsurl = document.querySelector('#vividseatsurl').value
      let addedbyt = document.querySelector('#username').textContent
      let shid = document.querySelector('#stubhuburl').value.replace(/[^0-9]/g, '');

      if(document.querySelector('#stubhuburl').value.includes('/venue/')){
      let shid = document.querySelector('#stubhuburl').value.split('venue/')[1].replace("/", "")}
      let vsid = document.querySelector('#vividseatsurl').value.replace(/[^0-9]/g, '');

      if(document.querySelector('#vividseatsurl').value.includes('/venue/')){
      let vsid = document.querySelector('#vividseatsurl').value.split('venue/')[1].replace("/", "")}

      else if(document.querySelector('#vividseatsurl').value.includes('/performer/')){
      let vsid = document.querySelector('#vividseatsurl').value.split('performer/')[1].replace("/", "");
      }

      var endpointUrl = "https://ubik.wiki/api/create/venues/";

      var params = {
          "site_venue_id": venueids,
          "added_by":addedbyt,
          "created_date":formattedDate,
          "name":venuename,
          "venue_url":venueurl,
          "city":venuecity,
          "state":venuestate,
          "country":venuecountry,
          "timezone":venuetimezone,
          "capacity":venuecapacity,
          "zip_code":venuezip,
          "vivid_url":vividseatsurl,
          "stubhub_url":stubhuburl,
          "vivid_venue_id":vsid,
          "stubhub_venue_id":shid,
          "source_site":source2
      }

      fetch(endpointUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(params)
      })
      .then(response => {
          response.text().then(text => {
          document.querySelector('#errortext2').textContent = "Error: " + text;
          });

        if (response.status === 200 || response.status === 201) {
      document.querySelector('#loading').style.display = "flex";
      document.querySelector('#Item-Container').style.display = "none";
      setTimeout(() => {
      window.location.href = "/add-event";
      }, 2000);

      } else {

      document.querySelector('#loading').style.display = "none";
      document.querySelector('#Item-Container').style.display = "flex";
      document.querySelector('#errortext2').style.display = 'flex';
      }
      })
      .then(data => {
        // Handle the response data or error message here
      })
      .catch(error => {

        console.log(error);
        document.querySelector('#loading').style.display = "none";
        document.querySelector('#Item-Container').style.display = "flex";
        document.querySelector('#errortext2').style.display = 'flex';
        document.querySelector('#errortext2').textContent = "Error: Venue Already Exists:"
      });
      })
