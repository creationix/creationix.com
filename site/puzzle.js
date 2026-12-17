const puzzle = document.querySelector('.puzzle')
puzzle.addEventListener('click', () => {
  const assembled = puzzle.getAttribute('aria-pressed') !== 'true'
  puzzle.setAttribute('aria-pressed', String(assembled))
  puzzle.querySelector('.hint').textContent = assembled ? 'Take apart' : 'Assemble'
})
