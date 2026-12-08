/*
 * Teragrep User Interface (ajs_01)
 * Copyright (C) 2019-2026 Suomen Kanuuna Oy
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
 *
 *
 * Additional permission under GNU Affero General Public License version 3
 * section 7
 *
 * If you modify this Program, or any covered work, by linking or combining it
 * with other code, such other code is not for that reason alone subject to any
 * of the requirements of the GNU Affero GPL version 3 as long as this Program
 * is the same Program as licensed from Suomen Kanuuna Oy without any additional
 * modifications.
 *
 * Supplemented terms under GNU Affero General Public License version 3
 * section 7
 *
 * Origin of the software must be attributed to Suomen Kanuuna Oy. Any modified
 * versions must be marked as "Modified version of" The Program.
 *
 * Names of the licensors and authors may not be used for publicity purposes.
 *
 * No rights are granted for use of trade names, trademarks, or service marks
 * which are in The Program if any.
 *
 * Licensee must indemnify licensors and authors for any liability that these
 * contractual assumptions impose on licensors and authors.
 *
 * To the extent this program is licensed as part of the Commercial versions of
 * Teragrep, the applicable Commercial License may apply to this file if you as
 * a licensee so wish it.
 */
import {render, screen, fireEvent} from '@testing-library/angular';
import {EditorStyleView} from './editorStyleView';

describe('EditorStyleView functional test', () => {
  it('Should have lineNumbersAre visible select default value true', async () => {
    const currentFontSize = 534;
    const updateFontSizeCallback = () => {};
    const updateLineNumberVisibilityCallback = () => {};
    const lineNumbersAreVisible = true;
    await render(EditorStyleView, {
      inputs:{
        currentFontSize: currentFontSize,
        lineNumbersAreVisible:lineNumbersAreVisible,
        updateFontSizeCallback:updateFontSizeCallback,
        updateLineNumberVisibilityCallback:updateLineNumberVisibilityCallback,
      }
    });
    const switchElement = screen.getByRole('switch') as HTMLInputElement;
    expect(switchElement.checked).toBe(true);
  });

  it('Should have lineNumbersAre visible select default value false', async () => {
    const currentFontSize = 534;
    const updateFontSizeCallback = () => {};
    const updateLineNumberVisibilityCallback = () => {};
    const lineNumbersAreVisible = false;
    await render(EditorStyleView, {
      inputs:{
        currentFontSize: currentFontSize,
        lineNumbersAreVisible:lineNumbersAreVisible,
        updateFontSizeCallback:updateFontSizeCallback,
        updateLineNumberVisibilityCallback:updateLineNumberVisibilityCallback,
      }
    });
    const switchElement = screen.getByRole('switch') as HTMLInputElement;
    expect(switchElement.checked).toBe(false);
  });

  it('Should have current fontSize selected', async () => {
    const currentFontSize = 534;
    const fontSizeOptions = [534];
    const updateFontSizeCallback = () => {};
    const updateLineNumberVisibilityCallback = () => {};
    const lineNumbersAreVisible = false;
    await render(EditorStyleView, {
      inputs:{
        currentFontSize: currentFontSize,
        lineNumbersAreVisible:lineNumbersAreVisible,
        updateFontSizeCallback:updateFontSizeCallback,
        updateLineNumberVisibilityCallback:updateLineNumberVisibilityCallback,
        fontSizeOptions:fontSizeOptions
      }
    });
    const select = screen.getByRole('listbox') as HTMLSelectElement;
    expect(fontSizeOptions[select.selectedIndex]).toEqual(currentFontSize);
  });

  it('Should render default font size options', async () => {
    const currentFontSize = 534;
    const updateFontSizeCallback = () => {};
    const updateLineNumberVisibilityCallback = () => {};
    const lineNumbersAreVisible = false;
    await render(EditorStyleView, {
      inputs:{
        currentFontSize: currentFontSize,
        lineNumbersAreVisible:lineNumbersAreVisible,
        updateFontSizeCallback:updateFontSizeCallback,
        updateLineNumberVisibilityCallback:updateLineNumberVisibilityCallback,
      }
    });
    const options =screen.getAllByRole('option') as HTMLOptionElement[];
    expect(options).toHaveLength(12);
    expect(options.find(o => o.text === '9')).toBeDefined();
    expect(options.find(o => o.text === '10')).toBeDefined();
    expect(options.find(o => o.text === '11')).toBeDefined();
    expect(options.find(o => o.text === '12')).toBeDefined();
    expect(options.find(o => o.text === '13')).toBeDefined();
    expect(options.find(o => o.text === '14')).toBeDefined();
    expect(options.find(o => o.text === '15')).toBeDefined();
    expect(options.find(o => o.text === '16')).toBeDefined();
    expect(options.find(o => o.text === '17')).toBeDefined();
    expect(options.find(o => o.text === '18')).toBeDefined();
    expect(options.find(o => o.text === '19')).toBeDefined();
    expect(options.find(o => o.text === '20')).toBeDefined();
  });

  it('Should evoke updateFontSizeCallback on change selecting font size', async () => {
    const currentFontSize = 534;
    const fontSizeOptions = [534];
    const updateFontSizeCallback = vi.fn();
    const updateLineNumberVisibilityCallback = () => {};
    const lineNumbersAreVisible = false;
    await render(EditorStyleView, {
      inputs:{
        currentFontSize: currentFontSize,
        lineNumbersAreVisible:lineNumbersAreVisible,
        updateFontSizeCallback:updateFontSizeCallback,
        updateLineNumberVisibilityCallback:updateLineNumberVisibilityCallback,
        fontSizeOptions:fontSizeOptions
      }
    });
    const select = screen.getByRole('listbox');
    fireEvent.change(select, {target:{value:fontSizeOptions[0]}});
    expect(updateFontSizeCallback).toHaveBeenCalledOnce();
  });

  it('Should evoke updateLineNumberVisibilityCallback on switching value', async () => {
    const currentFontSize = 534;
    const fontSizeOptions = [534];
    const updateFontSizeCallback = () => {};
    const updateLineNumberVisibilityCallback = vi.fn();
    const lineNumbersAreVisible = false;
    await render(EditorStyleView, {
      inputs:{
        currentFontSize: currentFontSize,
        lineNumbersAreVisible:lineNumbersAreVisible,
        updateFontSizeCallback:updateFontSizeCallback,
        updateLineNumberVisibilityCallback:updateLineNumberVisibilityCallback,
        fontSizeOptions:fontSizeOptions
      }
    });
    const switchElement = screen.getByRole('switch');
    fireEvent.click(switchElement);
    expect(updateLineNumberVisibilityCallback).toHaveBeenCalledOnce();
  });
});
