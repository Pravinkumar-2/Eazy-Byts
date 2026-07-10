const test = require('node:test');
const assert = require('node:assert/strict');
const BlogPost = require('./blogPost');

test('blog posts get a fallback title when the title is blank', async () => {
  const post = new BlogPost({ excerpt: 'A short excerpt for testing' });

  await post.validate();
  assert.equal(post.title, 'Untitled Post');
});
