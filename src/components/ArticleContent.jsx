import WordToken from "./WordToken";

// Find the sentence that contains this word, so the vocab card can show it.
// If no sentence matches, use the whole paragraph.
function findSentence(paragraph, word) {
  // Split after . ! or ? when the next character is a space.
  const sentences = paragraph.split(/(?<=[.!?])\s+/);
  const found = sentences.find(s => 
    s.toLowerCase().includes(word.toLowerCase())
  );
  return found || paragraph;
}

// Turn one paragraph of plain text into clickable words.
function renderParagraph(text, activeWord, onWordClick) {
  // Keep the spaces, so the paragraph still looks normal.
  const tokens = text.split(/(\s+)/);

  return tokens.map((token, index) => {
    // Spaces are not words. Show them as they are.
    if (!token.trim()) {
      return <span key={index}>{token}</span>;
    }

    // Drop punctuation so "Hello," becomes "hello".
    const normalized = token.replace(/[^a-zA-Z'-]/g, "").toLowerCase();
    // A word is only letters, apostrophes, or hyphens.
    const isWord = /^[a-zA-Z'-]+$/.test(token.replace(/[^a-zA-Z'-]/g, ""));

    // Numbers and symbols stay as plain text.
    if (!isWord) {
      return <span key={index}>{token}</span>;
    }

    return (
      <WordToken
        key={index}
        word={token}
        // Highlight the word the user clicked.
        isActive={normalized === activeWord?.toLowerCase()}
        // Send the clicked word, and its sentence, to the reader page.
        onClick={() => onWordClick?.(normalized, findSentence(text, normalized))}
      />
    );
  });
}

// The scraper gives us HTML. Turn it into a list of paragraphs, images, and headings.
function extractContent(htmlContent) {
  if (!htmlContent) return [];
  // Put the HTML into a hidden div so we can walk through its tags.
  const div = document.createElement('div');
  div.innerHTML = htmlContent;

  const items = [];

  function processNode(node) {
    if (node.nodeName === 'P') {
      const text = node.textContent.trim();
      // Skip empty paragraphs.
      if (text.length > 0) {
        items.push({ type: 'paragraph', text });
      }
    } else if (node.nodeName === 'IMG') {
      items.push({ type: 'image', src: node.src, alt: node.alt || '' });
    } else if (node.nodeName === 'H2' || node.nodeName === 'H3') {
      const text = node.textContent.trim();
      if (text.length > 0) {
        items.push({ type: 'heading', level: node.nodeName, text });
      }
    } else {
      // Other tags, like div, may have paragraphs inside. Look at their children.
      node.childNodes.forEach(processNode);
    }
  }

  div.childNodes.forEach(processNode);
  return items;
}

function ArticleContent({
  source,
  readTime,
  title,
  content,
  paragraphs,
  activeWord,
  onWordClick,
}) {

  
  // If the page already gave us plain paragraphs, use those.
  // Otherwise, pull paragraphs out of the scraped HTML.
  const items = paragraphs
    ? paragraphs.map(text => ({ type: 'paragraph', text }))
    : extractContent(content);

    return (
      <article>
        <p className="text-sm text-neutral-500">{source}</p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight">{title}</h1>
        <div className="mt-8 space-y-6 text-base leading-relaxed text-neutral-200 text-left">
          {items.map((item, index) => {
            // Draw each piece: a paragraph of clickable words, an image, or a heading.
            if (item.type === 'paragraph') {
              return (
                <p key={index}>
                  {item.text ? renderParagraph(item.text, activeWord, onWordClick) : null}
                </p>
              );
            }
            if (item.type === 'image') {
              return (
                <img
                  key={index}
                  src={item.src}
                  alt={item.alt}
                  className="w-full rounded-xl object-cover my-4"
                />
              );
            }
            if (item.type === 'heading') {
              return item.level === 'H2'
                ? <h2 key={index} className="text-2xl font-semibold text-white mt-8">{item.text}</h2>
                : <h3 key={index} className="text-xl font-semibold text-white mt-6">{item.text}</h3>;
            }
            return null;
          })}
        </div>
      </article>
    );
}

export default ArticleContent;
