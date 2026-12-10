import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { TextControl } from '@wordpress/components';
import EditorBlockShell from '../../_shared/EditorBlockShell';
import RepeaterField from '../../_shared/RepeaterField';

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { eyebrow, title, items, emptyText } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-istp2027-editor-block' } );

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="Delegate Notices" textDomain="cb-istp2027">
			<TextControl
				label={ __( 'Eyebrow (optional)', 'cb-istp2027' ) }
				value={ eyebrow }
				onChange={ ( value ) => setAttributes( { eyebrow: value } ) }
			/>
			<TextControl
				label={ __( 'Title (h2)', 'cb-istp2027' ) }
				value={ title }
				onChange={ ( value ) => setAttributes( { title: value } ) }
			/>
			<RepeaterField
				label={ __( 'Notices (shown undated first, then newest first, whatever order they are entered in)', 'cb-istp2027' ) }
				value={ items }
				onChange={ ( value ) => setAttributes( { items: value } ) }
				fields={ [
					{ name: 'date', label: __( 'Date', 'cb-istp2027' ), type: 'date' },
					{ name: 'message', label: __( 'Message', 'cb-istp2027' ), type: 'textarea' },
				] }
				emptyRow={ { date: '', message: '' } }
			/>
			<TextControl
				label={ __( 'Text to show when there are no notices (optional)', 'cb-istp2027' ) }
				help={ __( 'e.g. "There are no notices at the moment." Shown in place of the list; leave empty to show just the title.', 'cb-istp2027' ) }
				value={ emptyText }
				onChange={ ( value ) => setAttributes( { emptyText: value } ) }
			/>
		</EditorBlockShell>
	);
}
