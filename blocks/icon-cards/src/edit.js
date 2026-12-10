import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { TextControl, RadioControl } from '@wordpress/components';
import EditorBlockShell from '../../_shared/EditorBlockShell';
import RepeaterField from '../../_shared/RepeaterField';

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { title, cardLayout, cards } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-istp2027-editor-block' } );

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="Icon Cards" textDomain="cb-istp2027">
			<TextControl
				label={ __( 'Title (h2)', 'cb-istp2027' ) }
				value={ title }
				onChange={ ( value ) => setAttributes( { title: value } ) }
			/>
			<div className="cb-istp2027-radio-inline">
				<RadioControl
					label={ __( 'Card layout', 'cb-istp2027' ) }
					selected={ cardLayout }
					options={ [
						{ label: __( 'Icon beside the text', 'cb-istp2027' ), value: 'beside' },
						{ label: __( 'Icon above the text, outlined (e.g. contact details)', 'cb-istp2027' ), value: 'above' },
					] }
					onChange={ ( value ) => setAttributes( { cardLayout: value } ) }
				/>
			</div>
			<RepeaterField
				label={ __( 'Cards', 'cb-istp2027' ) }
				value={ cards }
				onChange={ ( value ) => setAttributes( { cards: value } ) }
				layout="column"
				fields={ [
					{ name: 'icon', label: __( 'Icon (SVG or PNG)', 'cb-istp2027' ), type: 'image' },
					{ name: 'title', label: __( 'Title (h3)', 'cb-istp2027' ), type: 'text' },
					{ name: 'content', label: __( 'Content', 'cb-istp2027' ), type: 'richtext' },
					{
						name: 'link',
						label: __( 'Link', 'cb-istp2027' ),
						help: __( 'Optional. For an email address or phone number, put mailto: or tel: before it in the URL (e.g. mailto:name@example.com).', 'cb-istp2027' ),
						type: 'link',
						linkTarget: true,
					},
				] }
				emptyRow={ { icon: 0, iconUrl: '', title: '', content: '', linkText: '', link: '', linkTarget: false } }
			/>
		</EditorBlockShell>
	);
}
