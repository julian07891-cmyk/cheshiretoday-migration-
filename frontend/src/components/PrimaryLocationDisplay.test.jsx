import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import CompactArticleCard from './CompactArticleCard';
import TopStoriesGrid from './homepage/TopStoriesGrid';

test.each([undefined, null, {kind:'place',label:'Astbury',confirmation:'manual',status:'needs_review'},
  {kind:'place',label:'Astbury',confirmation:'manual',status:'confirmed'}])('active public badges honour confirmation for %p', primary_location => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.createElement('div'), root = createRoot(host);
  const article = {id:'fixture',title:'Complete published headline',category:'Local News',
    location:'macclesfield',town:'Cheshire',primary_location,publishedDate:'2026-12-03T09:00:00Z',url:'/article/fixture/report'};
  try {
    act(() => root.render(<MemoryRouter><CompactArticleCard article={article} variant="editorial" mobileCompact desktopCompact /><TopStoriesGrid stories={[article]} /></MemoryRouter>));
    expect(host.textContent).not.toContain('macclesfield');
    expect(host.textContent).not.toContain('Cheshire');
    const confirmed = primary_location?.status === 'confirmed';
    expect(host.textContent.includes('Astbury')).toBe(confirmed);
    expect(host.textContent.includes('•')).toBe(confirmed);
    expect(host.textContent).toContain('Complete published headline');
    expect(host.querySelectorAll('a')).toHaveLength(2);
  } finally { act(() => root.unmount()); delete global.IS_REACT_ACT_ENVIRONMENT; }
});
