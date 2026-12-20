const search = document.querySelector("#archive-search");
const topics = [...document.querySelectorAll(".topics button")];
const posts = [...document.querySelectorAll(".archive .post")].map((post) => ({
  post,
  text: post.textContent.toLowerCase().replace(/\s+/g, " "),
}));
const status = document.querySelector("#archive-status");

function filterPosts() {
  const selectedTopic = topics.find((button) => button.getAttribute("aria-pressed") === "true").dataset.topic;
  const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let visible = 0;
  for (const { post, text } of posts) {
    const matchesTopic = !selectedTopic || post.dataset.topic === selectedTopic;
    post.hidden = !(matchesTopic && words.every((word) => text.includes(word)));
    if (!post.hidden) visible++;
  }
  status.textContent = visible ? "" : (document.documentElement.lang === "zh-CN" ? "没有匹配的文章，试试其他关键词或主题。" : "No articles match. Try a different search or topic.");
}

search.addEventListener("input", filterPosts);
for (const button of topics) {
  button.addEventListener("click", () => {
    for (const option of topics) option.setAttribute("aria-pressed", String(option === button));
    filterPosts();
  });
}
filterPosts();
