const monthTitle = document.querySelector('#month-title');
const calendarGrid = document.querySelector('#calendar-grid');
const dialog = document.querySelector('#post-dialog');
const postForm = document.querySelector('#post-form');
const postDateInput = document.querySelector('#post-date');
const toast = document.querySelector('#toast');

const channelDetails = {
  instagram: { label: 'Instagram', symbol: '◎' },
  tiktok: { label: 'TikTok', symbol: '♪' },
  linkedin: { label: 'LinkedIn', symbol: 'in' },
  pinterest: { label: 'Pinterest', symbol: 'p' }
};

const demoYear = new Date().getFullYear();
const demoMonth = new Date().getMonth() + 1;
const initialPosts = [
  { day: 1, channel: 'instagram', time: '10:30', title: 'A little holiday magic ✨' },
  { day: 2, channel: 'linkedin', time: '12:00', title: 'What we learned this year' },
  { day: 3, channel: 'tiktok', time: '17:30', title: 'Studio tour: winter edition' },
  { day: 4, channel: 'pinterest', time: '09:00', title: 'December moodboard' },
  { day: 7, channel: 'instagram', time: '11:00', title: 'Monday, but make it cozy' },
  { day: 8, channel: 'linkedin', time: '13:00', title: 'Small teams, big ideas' },
  { day: 9, channel: 'tiktok', time: '18:00', title: '3 things on our desk' },
  { day: 10, channel: 'instagram', time: '10:00', title: 'Behind the latest launch' },
  { day: 11, channel: 'pinterest', time: '14:00', title: 'Gift guide for creatives' },
  { day: 14, channel: 'instagram', time: '10:30', title: 'The week, in little moments' },
  { day: 15, channel: 'linkedin', time: '12:30', title: 'A note from our founder' },
  { day: 16, channel: 'tiktok', time: '17:00', title: 'Pack an order with us' },
  { day: 17, channel: 'instagram', time: '18:00', title: 'Your Thursday reminder ✨' },
  { day: 17, channel: 'pinterest', time: '09:30', title: 'A softer kind of holiday' },
  { day: 18, channel: 'linkedin', time: '11:00', title: 'The people behind the work' },
  { day: 21, channel: 'instagram', time: '10:00', title: 'A little year-end thank you' },
  { day: 22, channel: 'tiktok', time: '16:00', title: 'Our most-loved moments' },
  { day: 23, channel: 'pinterest', time: '09:00', title: 'Last-minute wrapping ideas' },
  { day: 24, channel: 'instagram', time: '11:30', title: 'Wishing you a warm one' },
  { day: 28, channel: 'linkedin', time: '12:00', title: 'Looking forward to what’s next' },
  { day: 29, channel: 'tiktok', time: '17:30', title: 'Our 2026 in 15 seconds' },
  { day: 30, channel: 'instagram', time: '10:00', title: 'A fresh page is waiting' },
  { day: 31, channel: 'pinterest', time: '15:00', title: 'New year, new inspiration' }
].map((post) => ({
  ...post,
  date: `${demoYear}-${String(demoMonth).padStart(2, '0')}-${String(post.day).padStart(2, '0')}`
}));

const savedPosts = loadPosts();
let activeFilter = 'all';
let visibleMonth = new Date();
visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
let toastTimeout;

function loadPosts() {
  try {
    const stored = JSON.parse(localStorage.getItem('orbit-posts') || 'null');
    return Array.isArray(stored)
      ? stored.map((post) => {
        if (!post.date) return post;
        const [year, month, day] = post.date.split('-').map(Number);
        return { ...post, date: dateKey(new Date(year, month - 1, day)) };
      })
      : [...initialPosts];
  } catch (error) {
    console.warn('Could not load saved posts from local storage.', error);
    return [...initialPosts];
  }
}

function storePosts() {
  try {
    localStorage.setItem('orbit-posts', JSON.stringify(savedPosts));
    return true;
  } catch (error) {
    console.error('Could not save posts to local storage.', error);
    showToast('Post added for this session, but could not be saved.');
    return false;
  }
}

function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function makePostCard(post) {
  const card = document.createElement('article');
  card.className = `post-card ${post.channel}${post.status === 'draft' ? ' draft' : ''}`;
  card.title = `${channelDetails[post.channel].label} · ${post.time} · ${post.title}`;
  card.setAttribute('aria-label', card.title);

  const title = document.createElement('span');
  title.className = 'post-title';
  title.textContent = post.title;
  const meta = document.createElement('span');
  meta.className = 'post-meta';
  const channel = document.createElement('span');
  channel.className = `social-dot ${post.channel}`;
  channel.textContent = channelDetails[post.channel].symbol;
  const time = document.createElement('span');
  time.textContent = post.time;
  meta.append(channel, time);
  card.append(title, meta);
  return card;
}

function renderCalendar() {
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  monthTitle.textContent = visibleMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const gridStart = new Date(year, month, 1 - startOffset);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cellCount = Math.ceil((startOffset + daysInMonth) / 7) * 7;
  const today = new Date();
  const greeting = document.querySelector('.greeting');
  greeting.firstChild.nodeValue = `${today.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()} `;
  const cells = [];

  for (let index = 0; index < cellCount; index += 1) {
    const date = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + index);
    const cell = document.createElement('div');
    cell.className = 'day-cell';
    if (date.getMonth() !== month) cell.classList.add('outside-month');
    if (dateKey(date) === dateKey(today)) cell.classList.add('today');

    const dayNumber = document.createElement('span');
    dayNumber.className = 'day-number';
    dayNumber.textContent = date.getDate();
    cell.append(dayNumber);

    const dayPosts = savedPosts
      .filter((post) => post.date === dateKey(date) || (!post.date && date.getMonth() === month && post.day === date.getDate()))
      .filter((post) => activeFilter === 'all' || post.channel === activeFilter)
      .sort((a, b) => a.time.localeCompare(b.time));
    dayPosts.slice(0, 2).forEach((post) => cell.append(makePostCard(post)));
    if (dayPosts.length > 2) {
      const more = document.createElement('div');
      more.className = 'more-posts';
      more.textContent = `+${dayPosts.length - 2} more`;
      cell.append(more);
    }
    cells.push(cell);
  }

  calendarGrid.replaceChildren(...calendarGrid.querySelectorAll('.weekday'), ...cells);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('visible');
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove('visible'), 2800);
}

function updateFilterCount() {
  const count = document.querySelector('#filter-count');
  count.textContent = activeFilter === 'all' ? '0' : '1';
  count.classList.toggle('visible', activeFilter !== 'all');
}

document.querySelector('#previous-month').addEventListener('click', () => {
  visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() - 1, 1);
  renderCalendar();
});
document.querySelector('#next-month').addEventListener('click', () => {
  visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1);
  renderCalendar();
});
document.querySelector('#today-button').addEventListener('click', () => {
  const now = new Date();
  visibleMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  renderCalendar();
});
document.querySelectorAll('.filter-chip').forEach((button) => {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll('.filter-chip').forEach((chip) => chip.classList.toggle('selected', chip === button));
    updateFilterCount();
    renderCalendar();
  });
});
document.querySelector('#filter-button').addEventListener('click', () => {
  document.querySelector('#channel-filters').classList.toggle('collapsed');
});

document.querySelector('#create-post').addEventListener('click', () => {
  const now = new Date();
  postDateInput.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  dialog.showModal();
  document.querySelector('#post-caption').focus();
});
document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
document.querySelector('#cancel-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
postForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!postForm.reportValidity()) return;

  const formData = new FormData(postForm);
  const [year, month, day] = String(formData.get('date')).split('-').map(Number);
  const post = {
    date: dateKey(new Date(year, month - 1, day)),
    day,
    channel: String(formData.get('channel')),
    time: String(formData.get('time')),
    title: String(formData.get('caption')).trim()
  };
  if (!post.title || !channelDetails[post.channel]) return;

  savedPosts.push(post);
  const saved = storePosts();
  visibleMonth = new Date(year, month - 1, 1);
  activeFilter = 'all';
  document.querySelectorAll('.filter-chip').forEach((chip) => chip.classList.toggle('selected', chip.dataset.filter === 'all'));
  updateFilterCount();
  renderCalendar();
  postForm.reset();
  dialog.close();
  showToast(saved ? 'Your post is scheduled. Looking good!' : 'Post added for this session, but could not be saved.');
});

document.querySelector('#upcoming-button').addEventListener('click', () => {
  const today = new Date();
  const nextPost = savedPosts
    .map((post) => ({ post, date: post.date ? new Date(`${post.date}T${post.time || '00:00'}`) : new Date(today.getFullYear(), today.getMonth(), post.day) }))
    .filter((entry) => entry.date >= new Date(today.getFullYear(), today.getMonth(), today.getDate()))
    .sort((a, b) => a.date - b.date)[0];
  if (!nextPost) {
    showToast('No upcoming posts yet. Create one to get started!');
    return;
  }
  visibleMonth = new Date(nextPost.date.getFullYear(), nextPost.date.getMonth(), 1);
  renderCalendar();
  showToast(`Your next post is ${nextPost.date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}.`);
});

renderCalendar();
