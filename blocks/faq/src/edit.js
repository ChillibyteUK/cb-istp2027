import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { TextControl } from '@wordpress/components';
import EditorBlockShell from '../../_shared/EditorBlockShell';
import RepeaterField from '../../_shared/RepeaterField';

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { title, items } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-istp2027-editor-block' } );

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="FAQ" textDomain="cb-istp2027">
			<TextControl
				label={ __( 'Topic title (h2)', 'cb-istp2027' ) }
				help={ __( 'Also the label in the FAQ Jump Links block. Its link is made from this title unless you set an HTML anchor under Advanced.', 'cb-istp2027' ) }
				value={ title }
				onChange={ ( value ) => setAttributes( { title: value } ) }
			/>
			<RepeaterField
				label={ __( 'Questions', 'cb-istp2027' ) }
				value={ items }
				onChange={ ( value ) => setAttributes( { items: value } ) }
				layout="column"
				fields={ [
					{ name: 'question', label: __( 'Question', 'cb-istp2027' ), type: 'text' },
					{
						name: 'answer',
						label: __( 'Answer', 'cb-istp2027' ),
						type: 'richtext',
						help: __( 'Use the toolbar for bold, italic and links. Shortcodes such as [contact_phone] also work.', 'cb-istp2027' ),
					},
				] }
				emptyRow={ { question: '', answer: '' } }
			/>
		</EditorBlockShell>
	);
}
