import { __ } from '@wordpress/i18n';
import { useBlockProps, MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { TextControl, TextareaControl, ToggleControl, RadioControl, Button } from '@wordpress/components';
import SiteUrlInput from '../../_shared/SiteUrlInput';
import EditorBlockShell from '../../_shared/EditorBlockShell';

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { breadcrumbs, title, iconId, iconUrl, intro, murmuration, linkText, linkUrl, linkTarget, buttonStyle } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-istp2027-editor-block' } );

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="Hero" textDomain="cb-istp2027">
			<ToggleControl
				label={ __( 'Show breadcrumbs above the title (sub-pages)', 'cb-istp2027' ) }
				help={ __( 'Appears automatically on pages that have a parent page; top-level pages never show it.', 'cb-istp2027' ) }
				checked={ breadcrumbs }
				onChange={ ( value ) => setAttributes( { breadcrumbs: value } ) }
			/>
			<div className="cb-istp2027-editor-field-pair cb-istp2027-editor-field-pair--60-40">
				<TextControl
					label={ __( 'Title (h1)', 'cb-istp2027' ) }
					value={ title }
					onChange={ ( value ) => setAttributes( { title: value } ) }
				/>
				<div className="cb-istp2027-editor-field">
					<span className="cb-istp2027-editor-field__label">{ __( 'Icon (optional, SVG or PNG)', 'cb-istp2027' ) }</span>
					<MediaUploadCheck>
						<MediaUpload
							onSelect={ ( media ) => setAttributes( { iconId: media.id, iconUrl: media.url } ) }
							allowedTypes={ [ 'image' ] }
							value={ iconId }
							render={ ( { open } ) => (
								<div className="cb-istp2027-editor-field__control cb-istp2027-editor-icon-picker">
									{ iconUrl && <img src={ iconUrl } alt="" /> }
									<Button variant="secondary" onClick={ open }>
										{ iconUrl ? __( 'Replace', 'cb-istp2027' ) : __( 'Select icon', 'cb-istp2027' ) }
									</Button>
									{ iconUrl && (
										<Button
											variant="tertiary"
											isDestructive
											onClick={ () => setAttributes( { iconId: 0, iconUrl: '' } ) }
										>
											{ __( 'Remove', 'cb-istp2027' ) }
										</Button>
									) }
								</div>
							) }
						/>
					</MediaUploadCheck>
				</div>
			</div>
			<TextareaControl
				label={ __( 'Intro', 'cb-istp2027' ) }
				value={ intro }
				onChange={ ( value ) => setAttributes( { intro: value } ) }
			/>
			<ToggleControl
				label={ __( 'Show murmuration animation', 'cb-istp2027' ) }
				help={ __( 'The animated flock of arrows beside the text. Visitors get a pause button, and it starts paused if their device asks for reduced motion.', 'cb-istp2027' ) }
				checked={ murmuration }
				onChange={ ( value ) => setAttributes( { murmuration: value } ) }
			/>
			<div className="cb-istp2027-editor-field-pair">
				<TextControl
					label={ __( 'Button text (optional)', 'cb-istp2027' ) }
					value={ linkText }
					onChange={ ( value ) => setAttributes( { linkText: value } ) }
				/>
				<SiteUrlInput
					label={ __( 'Button URL', 'cb-istp2027' ) }
					value={ linkUrl || '' }
					onChange={ ( value ) => setAttributes( { linkUrl: value } ) }
				/>
			</div>
			<ToggleControl
				label={ __( 'Open button link in a new tab', 'cb-istp2027' ) }
				checked={ linkTarget }
				onChange={ ( value ) => setAttributes( { linkTarget: value } ) }
			/>
			<div className="cb-istp2027-radio-inline">
				<RadioControl
					label={ __( 'Button style', 'cb-istp2027' ) }
					selected={ buttonStyle }
					options={ [
						{ label: __( 'Primary', 'cb-istp2027' ), value: 'primary' },
						{ label: __( 'Secondary', 'cb-istp2027' ), value: 'secondary' },
						{ label: __( 'Light', 'cb-istp2027' ), value: 'light' },
					] }
					onChange={ ( value ) => setAttributes( { buttonStyle: value } ) }
				/>
			</div>
		</EditorBlockShell>
	);
}
