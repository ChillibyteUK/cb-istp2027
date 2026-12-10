import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { TextControl, SelectControl, RadioControl, ToggleControl } from '@wordpress/components';
import EditorBlockShell from '../../_shared/EditorBlockShell';
import RepeaterField from '../../_shared/RepeaterField';
import LinkFields from '../../_shared/LinkFields';

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { title, headingLevel, titleStyle, cardStyle, columns, modal, iconSize, cards, paddingTop, paddingBottom } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-istp2027-editor-block' } );
	const useIcons = 'icons' === cardStyle;

	const fields = [
		...( useIcons ? [ { name: 'icon', label: __( 'Icon (SVG or PNG)', 'cb-istp2027' ), type: 'image' } ] : [] ),
		{ name: 'title', label: __( 'Card title', 'cb-istp2027' ), type: 'text' },
		{ name: 'content', label: __( 'Card content', 'cb-istp2027' ), type: 'richtext' },
		{ name: 'link', label: __( 'Link', 'cb-istp2027' ), type: 'link', linkTarget: true },
	];

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="Cards" textDomain="cb-istp2027">
			<div className="cb-istp2027-editor-field-pair cb-istp2027-editor-field-pair--wide-first">
				<TextControl
					label={ __( 'Title (optional)', 'cb-istp2027' ) }
					value={ title }
					onChange={ ( value ) => setAttributes( { title: value } ) }
				/>
				<SelectControl
					label={ __( 'Title level', 'cb-istp2027' ) }
					value={ headingLevel }
					options={ [
						{ label: 'H2', value: 'h2' },
						{ label: 'H3', value: 'h3' },
					] }
					onChange={ ( value ) => setAttributes( { headingLevel: value } ) }
				/>
				<SelectControl
					label={ __( 'Title style', 'cb-istp2027' ) }
					help={ undefined }
					value={ titleStyle || headingLevel }
					options={ [
						{ label: 'H2', value: 'h2' },
						{ label: 'H3', value: 'h3' },
					] }
					onChange={ ( value ) => setAttributes( { titleStyle: value } ) }
				/>
			</div>
			<div className="cb-istp2027-radio-inline">
				<RadioControl
					label={ __( 'Cards show', 'cb-istp2027' ) }
					selected={ cardStyle }
					options={ [
						{ label: __( 'Numbers (1, 2, 3…)', 'cb-istp2027' ), value: 'numbers' },
						{ label: __( 'Icons', 'cb-istp2027' ), value: 'icons' },
					] }
					onChange={ ( value ) => setAttributes( { cardStyle: value } ) }
				/>
			</div>
			{ useIcons && (
				<div className="cb-istp2027-radio-inline">
					<RadioControl
						label={ __( 'Columns (desktop)', 'cb-istp2027' ) }
						selected={ columns || '3' }
						options={ [
							{ label: '2', value: '2' },
							{ label: '3', value: '3' },
							{ label: '4', value: '4' },
						] }
						onChange={ ( value ) => setAttributes( { columns: value } ) }
					/>
				</div>
			) }
			{ useIcons && (
				<div className="cb-istp2027-radio-inline">
					<RadioControl
						label={ __( 'Image size', 'cb-istp2027' ) }
						help={ __( 'Logo gives a wide image area above the title, for organisation logos.', 'cb-istp2027' ) }
						selected={ iconSize || 'icon' }
						options={ [
							{ label: __( 'Icon', 'cb-istp2027' ), value: 'icon' },
							{ label: __( 'Logo', 'cb-istp2027' ), value: 'logo' },
						] }
						onChange={ ( value ) => setAttributes( { iconSize: value } ) }
					/>
				</div>
			) }
			{ useIcons && (
				<ToggleControl
					label={ __( 'Show each card\'s content in a popup', 'cb-istp2027' ) }
					help={ __( 'The card shows its icon and title with a "Read more" button; the content and link open in a dialog. Cards with no content are left as they are.', 'cb-istp2027' ) }
					checked={ !! modal }
					onChange={ ( value ) => setAttributes( { modal: value } ) }
				/>
			) }
			<RepeaterField
				label={ __( 'Cards', 'cb-istp2027' ) }
				value={ cards }
				onChange={ ( value ) => setAttributes( { cards: value } ) }
				layout="column"
				fields={ fields }
				emptyRow={ { icon: 0, iconUrl: '', title: '', content: '', linkText: '', link: '', linkTarget: false } }
			/>
			<LinkFields attributes={ attributes } setAttributes={ setAttributes } />
			<div className="cb-istp2027-editor-field-pair">
				<ToggleControl
					label={ __( 'Top padding', 'cb-istp2027' ) }
					checked={ paddingTop }
					onChange={ ( value ) => setAttributes( { paddingTop: value } ) }
				/>
				<ToggleControl
					label={ __( 'Bottom padding', 'cb-istp2027' ) }
					checked={ paddingBottom }
					onChange={ ( value ) => setAttributes( { paddingBottom: value } ) }
				/>
			</div>
		</EditorBlockShell>
	);
}
