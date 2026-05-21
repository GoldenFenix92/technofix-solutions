(function() {
  try {
    var theme = document.cookie.split('; ').find(function(row) { return row.startsWith('theme='); });
    if (theme) {
      theme = theme.split('=')[1];
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } else {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();