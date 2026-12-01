import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { TextControl } from '@wordpress/components';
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
	const { documentsLabel, summits } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-istp2027-editor-block' } );

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="Previous Summit Cards" textDomain="cb-istp2027">
			<TextControl
				label={ __( 'Documents heading', 'cb-istp2027' ) }
				help={ __( 'The label on the collapsible list of documents under each summit.', 'cb-istp2027' ) }
				value={ documentsLabel }
				onChange={ ( value ) => setAttributes( { documentsLabel: value } ) }
			/>
			<RepeaterField
				label={ __( 'Summits (first is shown first)', 'cb-istp2027' ) }
				value={ summits }
				onChange={ ( value ) => setAttributes( { summits: value } ) }
				layout="column"
				fields={ [
					{ name: 'image', label: __( 'Host image', 'cb-istp2027' ), type: 'image' },
					{ name: 'title', label: __( 'Title (e.g. ISTP 2026)', 'cb-istp2027' ), type: 'text' },
					{ name: 'country', label: __( 'Country', 'cb-istp2027' ), type: 'text' },
					{ name: 'city', label: __( 'City', 'cb-istp2027' ), type: 'text' },
					{ name: 'dates', label: __( 'Dates (e.g. 9–11 March 2026)', 'cb-istp2027' ), type: 'text' },
					{
						name: 'themes',
						label: __( 'Themes', 'cb-istp2027' ),
						type: 'textarea',
						help: __( 'One per line.', 'cb-istp2027' ),
					},
					{ name: 'summary', label: __( 'Summary', 'cb-istp2027' ), type: 'textarea' },
					{ name: 'link', label: __( 'Website link', 'cb-istp2027' ), type: 'link', linkTarget: true },
					{
						name: 'documents',
						label: __( 'Documents', 'cb-istp2027' ),
						type: 'repeater',
						fields: [
							{ name: 'link', label: __( 'Link', 'cb-istp2027' ), type: 'link', linkTarget: true },
							{
								name: 'file',
								label: __( 'or File (PDF, Word, Excel, PowerPoint) — overrides the URL', 'cb-istp2027' ),
								type: 'file',
								mimeTypes: DOCUMENT_TYPES,
							},
						],
						emptyRow: { linkText: '', link: '', linkTarget: false, file: 0, fileName: '' },
					},
				] }
				emptyRow={ {
					image: 0,
					imageUrl: '',
					title: '',
					country: '',
					city: '',
					dates: '',
					themes: '',
					summary: '',
					linkText: '',
					link: '',
					linkTarget: false,
					documents: [],
				} }
			/>
		</EditorBlockShell>
	);
}
