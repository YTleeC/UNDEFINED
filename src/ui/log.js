function log(message) {
  $('log').textContent = message + '\n\n' + $('log').textContent;
  if ($('overlay').hidden) $('lookHint').textContent = message;
}
