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
import {ReportParagraph} from './reportParagraph';
import {RenderNodeImpl} from '../../rendering/renderNode/renderNodeImpl';
import {signal} from '@angular/core';
import {RegisteredComponents} from '../../../ui/angular2+/componentRegistry/registeredComponents';

describe('ReportParagraph unit test', () => {
  it('Should not be a stub', () => {
    const paragraph = new RenderNodeImpl('', signal({}));
    const reportParagraph = new ReportParagraph(paragraph);
    expect(reportParagraph.isStub()).toBe(false);
  });

  it('Should have componentView', () => {
    const paragraph = new RenderNodeImpl('', signal({}));
    const reportParagraph = new ReportParagraph(paragraph);
    expect(reportParagraph.componentView()).toEqual(RegisteredComponents.REPORT_PARAGRAPH_VIEW);
  });

  it('Should have inputs', () => {
    const paragraphId = 'paragraphId';
    const width = 'width';
    const title = 'title';
    const actions = 'actions';
    const dplLog = 'dplLog';
    const output = 'output';
    const paragraph = new RenderNodeImpl('', signal({
      paragraphId: paragraphId,
      width: width,
      title: title,
      actions: actions,
      dplLog: dplLog,
      output: output,
    }));
    const reportParagraph = new ReportParagraph(paragraph);
    const inputs = reportParagraph.inputs()();
    expect(inputs.paragraphId).toEqual(paragraphId);
    expect(inputs.width).toEqual(width);
    expect(inputs.title).toEqual(title);
    expect(inputs.actions).toEqual(actions);
    expect(inputs.dplLog).toEqual(dplLog);
    expect(inputs.output).toEqual(output);
  });
});
