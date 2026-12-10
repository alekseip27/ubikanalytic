let sourceInstructions = [];

// Sources matched by event/venue ID prefix instead of URL (their links point to venue sites)
const PREFIX_MATCH_SOURCES = new Set(['open', 'opendate']);

function isPrefixMatchSource(record) {
  return PREFIX_MATCH_SOURCES.has(String(record.source || '').trim().toLowerCase());
}

function initializeSourceInstructions() {
  return fetch('https://ubik.wiki/api/source-instructions/?limit=100', {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  })
    .then(response => {
      if (!response.ok) {
        throw new Error('Network response was not ok: ' + response.statusText);
      }
      return response.json();
    })
    .then(data => {
      sourceInstructions = data.results;
      console.log("Source instructions loaded.");
    })
    .catch(error => {
      console.error('Error occurred during fetch:', error);
    });
}

// retrievefetch(url, ...ids) — ids are optional event/venue IDs, used for OPEN ("opd-...") events
function retrievefetch(url, ...ids) {
  url = url || '';

  if (!sourceInstructions.length) {
    console.log("Source instructions not loaded yet.");
    return {
      event_prefix: "other",
      venue_prefix: "other",
      url: url
    };
  }

  // 1. ID prefix first (OPEN): its events link to venue sites, which could
  //    otherwise match another source's URL token
  const idList = ids
    .flat()
    .map(v => String(v ?? '').trim().toLowerCase())
    .filter(Boolean);

  const prefixRecord = idList.length
    ? sourceInstructions.find(record => {
        if (!isPrefixMatchSource(record)) return false;
        return [record.event_prefix, record.venue_prefix]
          .map(p => String(p || '').trim().toLowerCase())
          .filter(Boolean)
          .some(prefix => idList.some(id => id.startsWith(prefix)));
      })
    : null;

  // 2. URL token match for every other source
  let matchingRecord = prefixRecord || sourceInstructions.find(record => {
    if (isPrefixMatchSource(record)) return false;
    if (record.contains) {
      let tokens = record.contains.split(',');
      return tokens.some(token => url.includes(token.trim()));
    }
    return false;
  });

  if (matchingRecord) {
    return {
      source: matchingRecord.source,
      event_prefix: matchingRecord.event_prefix,
      venue_prefix: matchingRecord.venue_prefix,
      url: url
    };
  } else {
    return {
      source:"OTHER",
      event_prefix: "other",
      venue_prefix: "other",
      url: url
    };
  }
}




function getdata(){

    step1 = false
    step2 = false
    emailchecked = false
    $("#purchasequantity").attr({"min" : 0});
    {
    event_id = document.location.href.split('https://www.ubikanalytic.com/buy-manual?id=')[1];
    var request = new XMLHttpRequest()
    let xanoUrl = new URL("https://ubik.wiki/api/event-venue/?site_event_id__iexact="+event_id)
      
    request.open('GET', xanoUrl.toString(), true)
    request.setRequestHeader('Authorization', `Bearer ${token}`);
    
    request.onload = function() {
    var event = JSON.parse(this.response)
    const events = event.results[0]
    if (request.status >= 200 && request.status < 400) {
    const itemContainer = document.getElementById("Item-Container")
    const item = document.getElementById('samplestyle')
    
    console.log(events)
    document.querySelector('#date').textContent = events.date
    document.querySelector('#event').textContent =  events.event_name
    document.querySelector('#venue').textContent =  events.venue_name
    document.querySelector('#time').textContent =  events.time
    document.querySelector('#url').textContent =  events.event_url

    // IDs are passed so OPEN ("opd-...") events are recognised even when their URL is a venue site
    let prefixes = retrievefetch(events.event_url, event_id, events.site_event_id, events.site_venue_id);
    if(prefixes && prefixes.source){
    document.getElementById('purchasesource').textContent = prefixes.source
    }

        
    let pam = events.purchased_amount
    if(pam){
    document.querySelector('#purchasetotal').textContent = parseInt(pam,10)
    } else {
    document.querySelector('#purchasetotal').textContent = '0'
    }
    
    
    itemContainer.appendChild(item);
    
    function copyToClipboard(text) {
    var $temp = $("<input>");
    $("body").append($temp);
    $temp.val(text).select();
    document.execCommand("copy");
    $temp.remove(); 
    }
    $('#url').click(function () { copyToClipboard($('#url').text()); });
    
    document.querySelector('#loading').style.display = "none";
    document.querySelector('#Item-Container').style.display = "flex";
    } else {
    console.log('error')
    }}
    request.send()
    }
    }
    
    let intervalIds;
    
    intervalIds = setInterval(retryClickingSearchBar, 1000);
    
    function retryClickingSearchBar() {
    if (token.length === 40) {
    // Source instructions first, so the event's source is known when the event is shown
    // (previously both ran at once and #purchasesource could stay empty)
    initializeSourceInstructions().then(getdata)

    clearInterval(intervalIds);
    }}
    
    
// Functions
    
function emailpart1() {
    let emailused = document.getElementById('purchaseemail').value;
    const emailurl = 'https://ubik.wiki/api/buyer-emails/?email__iexact=' + emailused;
    let http = new XMLHttpRequest();
  
    http.open("GET", emailurl, true);
    http.setRequestHeader("Content-type", "application/json; charset=utf-8");
    http.setRequestHeader('Authorization', `Bearer ${token}`);
  
    http.onreadystatechange = function() {
      if (http.readyState == 4) {
        if (http.status == 200) {
          let data = JSON.parse(http.responseText);
          emailid = data.results[0].id;
          openpurchases = data.results[0].open_purchases;
          email1 = true;
          // Call emailpart2() after emailpart1() has run
          emailpart2();
        }
      }
    };
  
    http.send();
  }
  
  function emailpart2() {

      const emailurl2 = 'https://ubik.wiki/api/update/buyer-emails/';
  
      if (openpurchases>0) {
        openpurchases++;
  
        var params = {
          "id": emailid,
          "open_purchases": openpurchases
        };
  
        
      } else {
  
        var params = {
          "id": emailid,
          "open_purchases": 1
        };
  
        
      }
        let http = new XMLHttpRequest();
  
        http.open("PUT", emailurl2, true);
        http.setRequestHeader("Content-type", "application/json; charset=utf-8");
        http.setRequestHeader('Authorization', `Bearer ${token}`);
  
        http.onreadystatechange = function() {
          if (http.readyState == 4) {
            if (http.status == 200) {
              emailchecked = true;
            }
          }
        };
  
        http.send(JSON.stringify(params));
      
  
  }
  
      
    
    function part1(){
        // 2. Update Event
          let palltime = Number(document.querySelector('#purchasetotal').textContent)
          let pthistime = Number(document.querySelector('#purchasequantity').value)
          let pcombined = palltime + pthistime
          var http = new XMLHttpRequest();
          var urll = "https://ubik.wiki/api/update/primary-events/"
          
          var params = {
          "site_event_id": event_id,
          "purchased_amount": pcombined
          }    
          http.open("PUT", urll, true);
          http.setRequestHeader("Content-type", "application/json; charset=utf-8");
          http.setRequestHeader('Authorization', `Bearer ${token}`);
    
        http.onreadystatechange = function() { 
        if (http.readyState == 4) {
        if (http.status == 200) { 
        var response = JSON.parse(http.responseText);
        step1 = true
        } else {
        
        }
          }
        };
          
        http.send(JSON.stringify(params));
          
        
        }
        
        function part2(){
            let eventname = document.querySelector('#event').textContent
            let eventdate = document.querySelector('#date').textContent
            let eventvenue = document.querySelector('#venue').textContent
            let eventsource = document.querySelector('#purchasesource').textContent
            let pq = document.querySelector('#purchasequantity').value
            let pm = document.querySelector('#purchaseemail').value
            let purchaseaccount = pm.slice(0,1).toUpperCase()
            let pc = document.querySelector('#purchaseconfirmation').value
            let purchasedby = document.querySelector('#username').textContent
            
            let palltime = Number(document.querySelector('#purchasetotal').textContent)
            let pthistime = Number(document.querySelector('#purchasequantity').value)
            let pcombined = palltime + pthistime
            
            let eventtime = document.querySelector('#time').textContent
            
            const pfilled = moment().tz('America/New_York').format('MM/DD/YYYY HH:mm:ss')
            const purchaseDate = moment().tz('America/New_York').format('MM/DD/YYYY, hh:mm A')
            
              const prefix = "Oneticket_";
              const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
              const idLength = 8;
              let randomId = prefix;
            
              for (let i = 0; i < idLength; i++) {
                const randomIndex = Math.floor(Math.random() * characters.length);
                randomId += characters.charAt(randomIndex);
              }
            
            
            var eventid = document.location.href.split('https://www.ubikanalytic.com/buy-manual?id=')[1]
            var http = new XMLHttpRequest();
            var endpointUrl = "https://ubik.wiki/api/create/order-history/"
            var param = {
            "event_name":eventname,
            "event_date":eventdate,
            "event_venue":eventvenue,
            "event_time":eventtime,
            "event_id":event_id,
            "purchase_source":eventsource,
            "purchase_quantity":pq,
            "purchase_quantity_total":pq,
            "purchase_quantity_alltime":pcombined,
            "purchase_email":pm,
            "confirmation":pc,
            "purchased_by":purchasedby,
            "purchase_account":purchaseaccount,
            "purchase_requested":"manual",
            "purchase_urgency":"manual",
            "purchase_difference":"manual",
            "p_requested":"manual",
            "p_filled":pfilled,
            "purchase_date":purchaseDate,
            "one_ticket_id":randomId
            }
            
            fetch(endpointUrl, {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(param)
            })
            .then(response => response.json())
            .then(data => {
            
            step2 = true
            document.querySelector('#loading').style.display = "flex";
            document.querySelector('#Item-Container').style.display = "none";
            })
            .catch(error => {
            console.log(error);
            });
            
            setTimeout(() => {
            if(!!$('#purchaseacc').text() == false) {
            $('#purchaseacc').text('noaccount')
            $('#purchaseacc').css('opacity', '0');
            }
            }, 1000);
        }
        
    // Functions end
    
    
    document.querySelector('#buybtn').addEventListener("click", () => {
    $('#buybtn').css({pointerEvents: "none"})
    part1()
    part2()
    emailpart1()
    })
    
    
    const checkStepsInterval = setInterval(() => {
        if (step1 && step2) {
          clearInterval(checkStepsInterval);
          setTimeout(() => {
            window.location.href = "/events";
          }, 2000);
        }
      }, 1000);
