import { render, screen } from '@testing-library/react';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { SurchargeNotice } from '../SurchargeNotice';

// The notice sits inside SurchargeManagementWidget, which is marked lang="en"
// until its own strings are translated, so the translated notice must carry
// its own tag or a Korean sentence would be announced as English.
describe('SurchargeNotice', () => {
  it.each([
    ['ko', 'ko', /UPS\/DHL은 할증료 API를 제공하지 않아/],
    ['en', 'en', /UPS and DHL offer no surcharge API/],
    ['cn', 'zh-CN', /UPS\/DHL 不提供附加费 API/],
  ])('speaks %s and tags it %s', (language, tag, text) => {
    localStorage.setItem('smartQuoteLanguage', language);
    render(
      <LanguageProvider>
        <SurchargeNotice />
      </LanguageProvider>,
    );
    expect(screen.getByText(text)).toHaveAttribute('lang', tag);
  });
});
