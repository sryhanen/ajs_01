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
import {RenderNode} from '../../rendering/renderNode/renderNode';
import {computed, Signal} from '@angular/core';
import {Paragraph} from '../paragraph';
import {Output} from '../../output/output';
import {Execution} from '../execution/execution';
import {Actions} from './actions';
import {RenderNodeImpl} from '../../rendering/renderNode/renderNodeImpl';
import {RegisteredComponents} from '../../../ui/angular2+/componentRegistry/registeredComponents';
import {WidthSelect} from '../widthSelect/widthSelect';
import {Editor} from '../editor/editor';
import {ExecutionImpl} from '../execution/executionImpl';
import {WebSocketPayload} from '../../webSocket/webSocketPayload/webSocketPayload';
import {Requestable} from '../../channel/requestable';
import {ExecutorImpl} from '../execution/executor/executorImpl';
import {Executor} from '../execution/executor/executor';

export class ActionsImpl implements Actions {
  private readonly _requestable:Requestable;
  private readonly _executionStatus:RenderNode;
  private readonly _clearOutput: RenderNode;
  private readonly _copyParagraph:RenderNode;
  private readonly _paragraphLink:RenderNode;
  private readonly _removeParagraph:RenderNode;
  private readonly _toggleParagraphExecution:RenderNode;
  private readonly _moveParagraph:RenderNode;
  private readonly _widthSelect:RenderNode;
  private readonly _execution:Execution;
  private readonly _executor:Executor;

  constructor(
    editor:Editor,
    output:Output,
    paragraph:Paragraph,
    widthSelect:WidthSelect,
    paragraphState:WebSocketPayload,
    execution:Execution = new ExecutionImpl(paragraphState, editor),
    executor:Executor = new ExecutorImpl(this, paragraphState, execution),
  ) {
    this._requestable = paragraph;
    this._execution = execution;
    this._executor = executor;
    this._executor = executor;
    this._executionStatus = this._execution.executionStatus();
    this._clearOutput = new RenderNodeImpl(RegisteredComponents.CLEAR_OUTPUT_VIEW, computed(() => ({
      clearOutputCallback:() => output.clear(),
      disable:this._execution.executionIsOngoing()()
    })));
    this._copyParagraph = new RenderNodeImpl(RegisteredComponents.COPY_PARAGRAPH_VIEW, computed(() => ({
      copyParagraphCallback: () => this._requestable.request({
        op:'COPY_PARAGRAPH',
        data:{}
      }),
      disable:this._execution.executionIsOngoing()()
    })));
    this._paragraphLink = new RenderNodeImpl(RegisteredComponents.PARAGRAPH_LINK_VIEW, computed(() => ({
      paragraphId:paragraph.id()
    })));
    this._removeParagraph = new RenderNodeImpl(RegisteredComponents.REMOVE_PARAGRAPH_VIEW, computed(() => ({
      removeParagraphCallback:() => this._requestable.request({
        op:'PARAGRAPH_REMOVE',
        data:{}
      }),
      disable:this._execution.executionIsOngoing()()
    })));
    this._toggleParagraphExecution = this._executor.toggler();
    this._widthSelect = widthSelect.print()();
    this._moveParagraph = new RenderNodeImpl(RegisteredComponents.MOVE_PARAGRAPH_VIEW, computed(() => ({
      moveParagraphCallback: (position:string) => this._requestable.request({
        op:'MOVE_PARAGRAPH',
        data:{
          position:position
        }
      })
    })));
  }

  response(json: object): void {
    this._execution.response(json);
  }

  request(json: object):void {
    this._requestable.request(json);
  }

  executor(): Signal<RenderNode> {
    return this._executor.executor();
  }

  executionStatus(): RenderNode {
    return this._executionStatus;
  }

  clearOutput(): RenderNode {
    return this._clearOutput;
  }

  copyParagraph(): RenderNode {
    return this._copyParagraph;
  }

  paragraphLink(): RenderNode {
    return this._paragraphLink;
  }

  removeParagraph(): RenderNode {
    return this._removeParagraph;
  }

  toggleParagraphExecution(): RenderNode {
    return this._toggleParagraphExecution;
  }

  selectWidth(): RenderNode {
    return this._widthSelect;
  }

  moveParagraph(): RenderNode {
    return this._moveParagraph;
  }
}
