// CsvQuery: a drop-in replacement for google.visualization.Query that reads a
// local CSV file (first row = header) instead of a Google Sheet.
//
//   var query = new CsvQuery('data/sheets/seagrass.csv');
//   query.send(function(response) { var data = response.getDataTable(); ... });
//
// Column types are inferred like the Google Sheets query did: a column whose
// non-empty values are all numbers becomes 'number', all M/D/YYYY dates becomes
// 'date', otherwise 'string'. Empty cells become null.
// Requires the Google Charts loader (google.visualization) to be loaded first.

function parseCsv(text) {
  var rows = [], row = [], field = '', inQuotes = false;
  text = text.replace(/^﻿/, '');
  for (var i = 0; i < text.length; i++) {
    var c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else { inQuotes = false; }
      } else { field += c; }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ',') {
      row.push(field); field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else {
      field += c;
    }
  }
  if (field !== '' || row.length > 0) { row.push(field); rows.push(row); }
  return rows;
}

function csvToDataTable(text) {
  var rows = parseCsv(text);
  var header = rows.shift() || [];
  rows = rows.filter(function(r) { return r.some(function(v) { return v.trim() !== ''; }); });

  var NUM = /^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/;
  var DATE = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;

  var types = header.map(function(_, j) {
    var vals = rows.map(function(r) { return (r[j] || '').trim(); })
                   .filter(function(v) { return v !== ''; });
    if (vals.length === 0) return 'string';
    if (vals.every(function(v) { return NUM.test(v); })) return 'number';
    if (vals.every(function(v) { return DATE.test(v); })) return 'date';
    return 'string';
  });

  var data = new google.visualization.DataTable();
  header.forEach(function(label, j) { data.addColumn(types[j], label); });
  data.addRows(rows.map(function(r) {
    return header.map(function(_, j) {
      var v = (r[j] || '').trim();
      if (v === '') return null;
      if (types[j] === 'number') return parseFloat(v);
      if (types[j] === 'date') {
        var m = DATE.exec(v);
        return new Date(+m[3], +m[1] - 1, +m[2]);
      }
      return v;
    });
  }));
  return data;
}

function CsvQuery(url) {
  this.url = url;
}

CsvQuery.prototype.send = function(callback) {
  var url = this.url;
  fetch(url)
    .then(function(res) {
      if (!res.ok) throw new Error('HTTP ' + res.status + ' fetching ' + url);
      return res.text();
    })
    .then(function(text) { return csvToDataTable(text); })
    .then(function(table) {
      // called outside the promise chain so errors in the callback are not
      // mistaken for load errors
      setTimeout(function() {
        callback({
          isError: function() { return false; },
          getMessage: function() { return ''; },
          getDetailedMessage: function() { return ''; },
          getDataTable: function() { return table; }
        });
      }, 0);
    }, function(err) {
      console.error(err);
      setTimeout(function() {
        callback({
          isError: function() { return true; },
          getMessage: function() { return 'Could not load ' + url; },
          getDetailedMessage: function() { return String(err); },
          getDataTable: function() { return null; }
        });
      }, 0);
    });
};
