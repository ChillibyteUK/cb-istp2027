import { __ } from '@wordpress/i18n';
import { TextControl, ToggleControl, RadioControl } from '@wordpress/components';
import SiteUrlInput from './SiteUrlInput';

/**
 * The optional link under a block's text: text, URL, new-tab toggle and style
 * (text link or button). Reads/writes the attributes linkText, linkUrl,
 * linkTarget and linkStyle — the same ones cb_istp2027_block_link() renders
 * (inc/utilities.php). The block's block.json must declare all four
 * (linkStyle defaulting to "link").
 *
 * @param {Object}   props
 * @param {Object}   props.attributes     Block attributes.
 * @param {Function} props.setAttributes  Block setAttributes.
 */
export default function LinkFields( { attributes, setAttributes } ) {
	const { linkText, linkUrl, linkTarget, linkStyle } = attributes;

	return (
		<>
			<div className="cb-istp2027-editor-field-pair">
				<TextControl
					label={ __( 'Link text (optional)', 'cb-istp2027' ) }
					value={ linkText }
					onChange={ ( value ) => setAttributes( { linkText: value } ) }
				/>
				<SiteUrlInput
					label={ __( 'Link URL', 'cb-istp2027' ) }
					value={ linkUrl || '' }
					onChange={ ( value ) => setAttributes( { linkUrl: value } ) }
				/>
			</div>
			<ToggleControl
				label={ __( 'Open link in a new tab', 'cb-istp2027' ) }
				checked={ linkTarget }
				onChange={ ( value ) => setAttributes( { linkTarget: value } ) }
			/>
			<div className="cb-istp2027-radio-inline">
				<RadioControl
					label={ __( 'Link style', 'cb-istp2027' ) }
					selected={ linkStyle }
					options={ [
						{ label: __( 'Text link', 'cb-istp2027' ), value: 'link' },
						{ label: __( 'Primary button', 'cb-istp2027' ), value: 'primary' },
						{ label: __( 'Secondary button', 'cb-istp2027' ), value: 'secondary' },
						{ label: __( 'Light button', 'cb-istp2027' ), value: 'light' },
					] }
					onChange={ ( value ) => setAttributes( { linkStyle: value } ) }
				/>
			</div>
		</>
	);
}
