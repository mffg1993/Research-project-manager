'use strict';
// Keep one stable order across the sidebar, cards, backups and GitHub metadata.
let draggedProjectId = '';
let dragClickUntil = 0;
function projectDropTarget(event) {
  return event.target instanceof Element ? event.target.closest('.project-draggable[data-id]') : null;
}
function moveProject(sourceId, targetId, after = false) {
  if (!sourceId || sourceId === targetId) return false;
  const source = db.projects.find(p => p.id === sourceId);
  const target = db.projects.find(p => p.id === targetId);
  if (!source || !target || !!source.archived !== !!target.archived) return false;
  const all = orderedProjects().map(p => p.id);
  const group = orderedProjects().filter(p => !!p.archived === !!source.archived).map(p => p.id);
  const remaining = group.filter(id => id !== sourceId);
  const index = remaining.indexOf(targetId);
  if (index < 0) return false;
  remaining.splice(index + (after ? 1 : 0), 0, sourceId);
  const groupSet = new Set(group);
  let next = 0;
  const order = all.map(id => groupSet.has(id) ? remaining[next++] : id);
  if (order.every((id, i) => id === all[i])) return false;
  db.projectOrder = order;
  void save().catch(error => alert('Could not save project order: ' + error.message));
  return true;
}
function clearProjectDropHint() {
  document.querySelectorAll('.drop-before,.drop-after,.dragging-project').forEach(el => el.classList.remove('drop-before','drop-after','dragging-project'));
}
function afterDropPoint(event, target) {
  const box = target.getBoundingClientRect();
  return target.classList.contains('project-card') ? event.clientX >= box.left + box.width / 2 : event.clientY >= box.top + box.height / 2;
}
document.addEventListener('dragstart', event => {
  const target = projectDropTarget(event);
  if (!target || !db.projects.some(p => p.id === target.dataset.id)) return;
  draggedProjectId = target.dataset.id;
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/plain', draggedProjectId);
  requestAnimationFrame(() => target.classList.add('dragging-project'));
});
document.addEventListener('dragover', event => {
  const target = projectDropTarget(event);
  if (!draggedProjectId || !target || target.dataset.id === draggedProjectId) return;
  const source = db.projects.find(p => p.id === draggedProjectId);
  const destination = db.projects.find(p => p.id === target.dataset.id);
  if (!source || !destination || !!source.archived !== !!destination.archived) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
  clearProjectDropHint();
  target.classList.add(afterDropPoint(event,target) ? 'drop-after' : 'drop-before');
});
document.addEventListener('drop', event => {
  const target = projectDropTarget(event);
  if (target && draggedProjectId) {
    event.preventDefault();
    if (moveProject(draggedProjectId,target.dataset.id,afterDropPoint(event,target))) dragClickUntil = Date.now() + 500;
  }
  draggedProjectId = '';
  clearProjectDropHint();
});
document.addEventListener('dragend', () => { draggedProjectId = ''; clearProjectDropHint() });
document.addEventListener('click', event => {
  if (Date.now() < dragClickUntil && projectDropTarget(event)) { event.preventDefault(); event.stopImmediatePropagation() }
}, true);
document.addEventListener('keydown', event => {
  if (!event.altKey || !['ArrowUp','ArrowDown'].includes(event.key)) return;
  const target = projectDropTarget(event);
  if (!target) return;
  const source = db.projects.find(p => p.id === target.dataset.id);
  const group = orderedProjects().filter(p => !!p.archived === !!source?.archived);
  const index = group.findIndex(p => p.id === source?.id);
  const neighbor = group[index + (event.key === 'ArrowUp' ? -1 : 1)];
  if (!neighbor) return;
  event.preventDefault();
  moveProject(source.id,neighbor.id,event.key === 'ArrowDown');
});
