import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { TextControl, RadioControl } from '@wordpress/components';
import EditorBlockShell from '../../_shared/EditorBlockShell';
import RepeaterField from '../../_shared/RepeaterField';

const DOCUMENT_TYPES = [
	'application/pdf',
	'application/msword',
	'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
	'application/vnd.ms-excel',
	'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
	'application/vnd.ms-powerpoint',
	'application/vnd.openxmlformats-officedocument.presentationml.presentation',
];

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { title, columns, items } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-istp2027-editor-block' } );

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="Documents" textDomain="cb-istp2027">
			<TextControl
				label={ __( 'Title (optional, h2)', 'cb-istp2027' ) }
				value={ title }
				onChange={ ( value ) => setAttributes( { title: value } ) }
			/>
			<div className="cb-istp2027-radio-inline">
				<RadioControl
					label={ __( 'Columns (desktop)', 'cb-istp2027' ) }
					selected={ columns || '2' }
					options={ [
						{ label: '1', value: '1' },
						{ label: '2', value: '2' },
					] }
					onChange={ ( value ) => setAttributes( { columns: value } ) }
				/>
			</div>
			<RepeaterField
				label={ __( 'Documents', 'cb-istp2027' ) }
				value={ items }
				onChange={ ( value ) => setAttributes( { items: value } ) }
				layout="column"
				fields={ [
					{ name: 'title', label: __( 'Title', 'cb-istp2027' ), type: 'text', help: __( 'Left blank, an uploaded file uses its Media Library title.', 'cb-istp2027' ) },
					{ name: 'description', label: __( 'Description (optional)', 'cb-istp2027' ), type: 'textarea' },
					{ name: 'source', label: __( 'Source (optional, e.g. OECD)', 'cb-istp2027' ), type: 'text' },
					{ name: 'date', label: __( 'Date (optional, e.g. March 2026)', 'cb-istp2027' ), type: 'text' },
					{
						name: 'file',
						label: __( 'File (PDF, Word, Excel, PowerPoint)', 'cb-istp2027' ),
						type: 'file',
						mimeTypes: DOCUMENT_TYPES,
					},
					{
						name: 'url',
						label: __( 'or URL', 'cb-istp2027' ),
						type: 'url',
						help: __( 'Used when no file is chosen. A link to another website opens in a new tab and is marked with an arrow-in-a-box icon.', 'cb-istp2027' ),
					},
				] }
				emptyRow={ { title: '', description: '', source: '', date: '', file: 0, fileName: '', url: '' } }
			/>
		</EditorBlockShell>
	);
}
