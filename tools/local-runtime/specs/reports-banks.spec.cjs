const {test,expect}=require('@playwright/test');
// Real captured authenticated session required; no token injection or provider mocks.
test('reports and bank reference availability, no fake external sync',async({page})=>{
 await page.goto('/money/reports');await expect(page.getByTestId('financial-reports')).toBeVisible();
 await expect(page.getByText('ریال IRR در مدل فعلی پشتیبانی نمی‌شود؛ تبدیل ریال/تومان انجام نمی‌شود.',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 await page.goto('/money/connected-banks');await expect(page.getByTestId('bank-connections')).toBeVisible();
 await expect(page.getByText('اتصال بانکی خارجی در دسترس نیست',{exact:true})).toBeVisible();
 expect(await page.getByRole('textbox').count()).toBe(0);
});
