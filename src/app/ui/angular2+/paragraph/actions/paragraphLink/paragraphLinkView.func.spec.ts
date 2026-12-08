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
import {ParagraphLinkView} from './paragraphLinkView';

describe('ParagraphLinkView functional test', () => {
  vi.mock('bootstrap', () => {
    const mockInstance = {
      show: vi.fn(),
      hide: vi.fn(),
      dispose: vi.fn(),
    };
    return {
      Toast: class {
        static getOrCreateInstance = vi.fn(() => mockInstance);
        static getInstance = vi.fn(() => mockInstance);
        show = mockInstance.show;
        hide = mockInstance.hide;
        dispose = mockInstance.dispose;
      },
    };
  });

  it('Should copy text to clipboard on click', async () => {
    const paragraphId = 'paragraphId';
    await render(ParagraphLinkView,  {
      inputs:{
        paragraphId:paragraphId
      }
    });
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', {
      clipboard:{
        writeText: writeTextMock
      }
    });
    const link = screen.getByTitle('Link to paragraph');
    fireEvent.click(link);
    expect(writeTextMock).toHaveBeenCalledOnce();
  });

  it('Previous paragraphId should be overwritten on click', async () => {
    const initialUrlText = 'notebook/note1/#paragraphId1';
    window.history.pushState({}, '', initialUrlText);
    const paragraphId = 'paragraphId';
    await render(ParagraphLinkView,  {
      inputs:{
        paragraphId:paragraphId
      }
    });
    const clipboardFake = {
      linkValue: '',
      async writeText(text: string): Promise<void> {
        this.linkValue = text;
      },
    };
    vi.stubGlobal('navigator', {
      clipboard:clipboardFake
    });
    const link = screen.getByTitle('Link to paragraph');
    fireEvent.click(link);
    expect(clipboardFake.linkValue).not.toContain(initialUrlText);
    window.history.pushState({}, '', '/'); // clean the modified history
  });
});
