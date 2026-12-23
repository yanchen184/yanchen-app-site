window.notes.save('hello rea')
window.notes.search('rea').then((hits) => console.log(hits))
window.notes.remove(0)
window.notes.run('export').then((json) => console.log(json))
