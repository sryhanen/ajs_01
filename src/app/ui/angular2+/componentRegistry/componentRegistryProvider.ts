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
import {Provider, Type} from '@angular/core';
import {COMPONENT_REGISTRY} from './componentRegistry';
import {RegisteredComponents} from './registeredComponents';
import {InterpreterErrorView} from '../interpreterError/interpreterErrorView';
import {AngularOutputView} from '../output/outputViews/angularOutputView/angularOutputView';
import {DataTablesOutputView} from '../output/outputViews/dataTablesOutputView/dataTablesOutputView';
import {HtmlOutputView} from '../output/outputViews/htmlOutputView/htmlOutputView';
import {TextOutputView} from '../output/outputViews/textOutputView/textOutputView';
import {UPlotOutputView} from '../output/outputViews/uPlotOutputView/uPlotOutputView';
import {OutputSwitcherView} from '../output/switcher/outputSwitcherView';
import {OutputSwitcherButtonView} from '../output/switcher/switcherButton/outputSwitcherButtonView';
import {OutputView} from '../output/outputView';
import {NotebookIndexCollectionView} from '../notebookIndexCollection/notebookIndexCollectionView';
import {NotebookView} from '../notebook/notebookView';
import {ParagraphCollectionView} from '../paragraphCollection/paragraphCollectionView';
import {ParagraphView} from '../paragraph/paragraphView';
import {NotebookIndexView} from '../notebookIndex/notebookIndexView';
import {EditorView} from '../paragraph/editor/editorView';
import {DplLogView} from '../paragraph/dplLog/dplLogView';
import {EditorStyleView} from '../paragraph/editor/editorStyle/editorStyleView';
import {ActionBarView} from '../paragraph/actionBar/actionBarView';
import {StartExecutionView} from '../paragraph/execution/startExecution/startExecutionView';
import {CancelExecutionView} from '../paragraph/execution/cancelExecution/cancelExecutionView';
import {ExecutionStatusView} from '../paragraph/execution/executionStatus/executionStatusView';
import {TitleView} from '../paragraph/title/titleView';
import {ClearOutputView} from '../paragraph/actions/clearOutput/clearOutputView';
import {CopyParagraphView} from '../paragraph/actions/copyParagraph/copyParagraphView';
import {ParagraphLinkView} from '../paragraph/actions/paragraphLink/paragraphLinkView';
import {RemoveParagraphView} from '../paragraph/actions/removeParagraph/removeParagraphView';
import {TogglerView} from '../paragraph/execution/toggler/togglerView';
import {WidthSelectView} from '../paragraph/actions/widthSelect/widthSelectView';
import {MoveParagraphView} from '../paragraph/actions/moveParagraph/moveParagraphView';
import {ReportNotebookView} from '../reportMode/notebook/reportNotebookView';
import {ReportParagraphCollectionView} from '../reportMode/paragraphCollection/reportParagraphCollectionView';
import {ReportParagraphView} from '../reportMode/paragraph/reportParagraphView';

export const ComponentRegistryProvider: Provider = {
  provide: COMPONENT_REGISTRY,
  useValue: new Map<string, Type<unknown>>([
    [RegisteredComponents.INTERPRETER_ERROR_VIEW, InterpreterErrorView],
    [RegisteredComponents.ANGULAR_OUTPUT_VIEW, AngularOutputView],
    [RegisteredComponents.DATATABLES_OUTPUT_VIEW, DataTablesOutputView],
    [RegisteredComponents.HTML_OUTPUT_VIEW, HtmlOutputView],
    [RegisteredComponents.TEXT_OUTPUT_VIEW, TextOutputView],
    [RegisteredComponents.UPLOT_OUTPUT_VIEW, UPlotOutputView],
    [RegisteredComponents.OUTPUT_SWITCHER_VIEW, OutputSwitcherView],
    [RegisteredComponents.OUTPUT_SWITCHER_BUTTON_VIEW, OutputSwitcherButtonView],
    [RegisteredComponents.NOTEBOOK_INDEX_COLLECTION_VIEW, NotebookIndexCollectionView],
    [RegisteredComponents.NOTEBOOK_VIEW, NotebookView],
    [RegisteredComponents.PARAGRAPH_COLLECTION_VIEW, ParagraphCollectionView],
    [RegisteredComponents.PARAGRAPH_VIEW, ParagraphView],
    [RegisteredComponents.OUTPUT_VIEW, OutputView],
    [RegisteredComponents.NOTEBOOK_INDEX_VIEW, NotebookIndexView],
    [RegisteredComponents.EDITOR_VIEW, EditorView],
    [RegisteredComponents.DPL_LOG_VIEW, DplLogView],
    [RegisteredComponents.EDITOR_STYLE_VIEW, EditorStyleView],
    [RegisteredComponents.ACTION_BAR_VIEW, ActionBarView],
    [RegisteredComponents.EXECUTION_STATUS_VIEW, ExecutionStatusView],
    [RegisteredComponents.START_EXECUTION_VIEW, StartExecutionView],
    [RegisteredComponents.CANCEL_EXECUTION_VIEW, CancelExecutionView],
    [RegisteredComponents.TITLE_VIEW, TitleView],
    [RegisteredComponents.CLEAR_OUTPUT_VIEW, ClearOutputView],
    [RegisteredComponents.COPY_PARAGRAPH_VIEW, CopyParagraphView],
    [RegisteredComponents.PARAGRAPH_LINK_VIEW, ParagraphLinkView],
    [RegisteredComponents.REMOVE_PARAGRAPH_VIEW, RemoveParagraphView],
    [RegisteredComponents.TOGGLER_VIEW, TogglerView],
    [RegisteredComponents.WIDTH_SELECT_VIEW, WidthSelectView],
    [RegisteredComponents.MOVE_PARAGRAPH_VIEW, MoveParagraphView],
    [RegisteredComponents.REPORT_NOTEBOOK_VIEW, ReportNotebookView],
    [RegisteredComponents.REPORT_PARAGRAPH_COLLECTION_VIEW, ReportParagraphCollectionView],
    [RegisteredComponents.REPORT_PARAGRAPH_VIEW, ReportParagraphView],
  ])
};
