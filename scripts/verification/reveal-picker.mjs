import {getRevealPreset} from '@amal/shared/reveal-presets';
export function revealPicker(panel){
  return {
    async selectOption(id){
      const family=id.startsWith('classic:')?'classics':getRevealPreset(id)?.family;
      await panel.locator(`[data-reveal-family="${family}"]`).click();
      await panel.locator(`.reveal-choice:has(input[value="${id}"])`).click();
    },
    inputValue:()=>panel.locator('input[type=radio]:checked').inputValue(),
  };
}
