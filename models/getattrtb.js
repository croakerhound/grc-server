var getattrtb = function (data) {
  for (var i = 0; i < Object.keys(data).length; i++) {
    if (data['countrow' + (i + 1)]) {
      this['rowcount' + i] = data['countrow' + (i + 1)].value
    }
  }
  for (i = 0; i < Object.keys(data).length; i++) {
    if (data['type' + (i + 1)]) {
      this['type' + i] = data['type' + (i + 1)].value
    }
  }
}

module.exports = getattrtb
