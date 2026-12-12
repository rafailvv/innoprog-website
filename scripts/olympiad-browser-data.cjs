// Article copy and external materials render only in the server detail page.
// Do not send all of those pages with each interactive filter or bookmark.
module.exports = function olympiadBrowserData(source) {
  return JSON.stringify(JSON.parse(source).map((item) => {
    for (const field of ["info", "steps", "practice", "note", "resources", "site", "archive", "register", "sample", "extra"]) {
      delete item[field];
    }
    return item;
  }));
};
