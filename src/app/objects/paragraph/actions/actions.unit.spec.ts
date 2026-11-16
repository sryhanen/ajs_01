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
import {Actions} from './actions';
import {ActionsImpl} from './actionsImpl';
import {Editor} from '../editor/editor';
import {Output} from '../../output/output';
import {Paragraph} from '../paragraph';
import {WidthSelect} from '../widthSelect/widthSelect';
import {WebSocketPayload} from '../../webSocket/webSocketPayload/webSocketPayload';
import {Execution} from '../execution/execution';
import {EditorFake} from '../../../../test/fakes/app/paragraph/editor/editorFake';
import {OutputFake} from '../../../../test/fakes/app/output/outputFake';
import {ParagraphFake} from '../../../../test/fakes/app/paragraph/paragraphFake';
import {WebSocketPayloadImpl} from '../../webSocket/webSocketPayload/webSocketPayloadImpl';
import {WidthSelectFake} from '../../../../test/fakes/app/paragraph/widthSelect/widthSelectFake';
import {ServerParagraphFakeImpl} from '../../../../test/fakes/server/paragraph/serverParagraphFakeImpl';
import {ExecutionFake} from '../../../../test/fakes/app/paragraph/execution/executionFake';

describe('Actions unit test', () => {
  let actions:Actions;
  let editor: Editor;
  let output: Output;
  let paragraph: Paragraph;
  let width: WidthSelect;
  let paragraphState: WebSocketPayload;
  let execution: Execution;

  beforeEach(() => {
    editor = new EditorFake();
    output = new OutputFake();
    paragraph = new ParagraphFake();
    width = new WidthSelectFake();
    paragraphState = new WebSocketPayloadImpl(new ServerParagraphFakeImpl().paragraphState());
    execution = new ExecutionFake();
    actions = new ActionsImpl(editor, output, paragraph,width, paragraphState, execution);
  });

  it('Should have executor', () => {
    expect(actions.executor()().isStub()).toBe(false);
  });

  it('Should have executionStatus', () => {
    expect(actions.executionStatus().isStub()).toBe(false);
  });

  it('Should have clearOutput', () => {
    expect(actions.clearOutput().isStub()).toBe(false);
  });

  it('Should have copyParagraph', () => {
    expect(actions.copyParagraph().isStub()).toBe(false);
  });

  it('Should have paragraphLink', () => {
    expect(actions.paragraphLink().isStub()).toBe(false);
  });

  it('Should have removeParagraph', () => {
    expect(actions.removeParagraph().isStub()).toBe(false);
  });

  it('Should have toggleParagraphExecution', () => {
    expect(actions.toggleParagraphExecution().isStub()).toBe(false);
  });

  it('Should have selectWidth', () => {
    expect(actions.selectWidth().isStub()).toBe(false);
  });

  it('Should have moveParagraph', () => {
    expect(actions.moveParagraph().isStub()).toBe(false);
  });

  it('Should respond execution', () => {
    const response = {
      op:'',
      data:{}
    };
    const executionSpy = vi.spyOn(execution, 'response');
    actions.response(response);
    expect(executionSpy).toHaveBeenCalledExactlyOnceWith(response);
  });

  it('Should request paragraph', () => {
    const request = {
      op:'',
      data:{}
    };
    const paragraphSpy = vi.spyOn(paragraph, 'request');
    actions.request(request);
    expect(paragraphSpy).toHaveBeenCalledExactlyOnceWith(request);
  });
});
