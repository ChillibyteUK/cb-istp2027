import { __ } from '@wordpress/i18n';
import { useBlockProps, useInnerBlocksProps, RichText } from '@wordpress/block-editor';
import { TextControl, ToggleControl } from '@wordpress/components';
import SiteUrlInput from '../../_shared/SiteUrlInput';
import EditorBlockShell from '../../_shared/EditorBlockShell';
import ImageField from '../../_shared/ImageField';

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { title, cardIcon, cardIconUrl, cardTitle, cardText, linkText, linkUrl, linkTarget } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-istp2027-editor-block' } );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'cb-istp2027-editor-field__control cb-istp2027-inner-content' },
		{
			allowedBlocks: [ 'core/paragraph', 'core/list', 'core/heading', 'core/spacer' ],
			template: [ [ 'core/paragraph' ] ],
			templateLock: false,
		}
	);

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="Title, Text & Card" textDomain="cb-istp2027">
			<TextControl
				label={ __( 'Title (h2)', 'cb-istp2027' ) }
				value={ title }
				onChange={ ( value ) => setAttributes( { title: value } ) }
			/>
			<div className="cb-istp2027-editor-field">
				<label className="cb-istp2027-editor-field__label">{ __( 'Text (under the title)', 'cb-istp2027' ) }</label>
				<div { ...innerBlocksProps } />
			</div>
			<ImageField
				label={ __( 'Card icon (SVG or PNG, optional)', 'cb-istp2027' ) }
				id={ cardIcon }
				url={ cardIconUrl }
				onSelect={ ( media ) => setAttributes( { cardIcon: media.id, cardIconUrl: media.url } ) }
				onClear={ () => setAttributes( { cardIcon: 0, cardIconUrl: '' } ) }
			/>
			<TextControl
				label={ __( 'Card title', 'cb-istp2027' ) }
				value={ cardTitle }
				onChange={ ( value ) => setAttributes( { cardTitle: value } ) }
			/>
			<div className="cb-istp2027-editor-field">
				<label className="cb-istp2027-editor-field__label">{ __( 'Card text', 'cb-istp2027' ) }</label>
				<RichText
					tagName="div"
					className="cb-istp2027-editor-field__control"
					aria-label={ __( 'Card text', 'cb-istp2027' ) }
					placeholder={ __( 'Card text', 'cb-istp2027' ) }
					value={ cardText }
					onChange={ ( value ) => setAttributes( { cardText: value } ) }
					allowedFormats={ [ 'core/bold', 'core/italic', 'core/link' ] }
				/>
			</div>
			<div className="cb-istp2027-editor-field-pair">
				<TextControl
					label={ __( 'Card link title', 'cb-istp2027' ) }
					value={ linkText }
					onChange={ ( value ) => setAttributes( { linkText: value } ) }
				/>
				<SiteUrlInput
					label={ __( 'Card link URL', 'cb-istp2027' ) }
					value={ linkUrl || '' }
					onChange={ ( value ) => setAttributes( { linkUrl: value } ) }
				/>
			</div>
			<p className="cb-istp2027-editor-field__help" style={ { padding: '0 1rem', margin: 0, background: '#fff' } }>
				{ __( 'For an email address or phone number, put mailto: or tel: before it in the URL (e.g. mailto:name@example.com).', 'cb-istp2027' ) }
			</p>
			<ToggleControl
				label={ __( 'Open the card link in a new tab', 'cb-istp2027' ) }
				checked={ linkTarget }
				onChange={ ( value ) => setAttributes( { linkTarget: value } ) }
			/>
		</EditorBlockShell>
	);
}
