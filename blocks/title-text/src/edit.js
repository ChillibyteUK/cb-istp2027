import { __ } from '@wordpress/i18n';
import { useBlockProps, useInnerBlocksProps } from '@wordpress/block-editor';
import { TextControl, ToggleControl, SelectControl } from '@wordpress/components';
import EditorBlockShell from '../../_shared/EditorBlockShell';
import RepeaterField from '../../_shared/RepeaterField';
import LinkFields from '../../_shared/LinkFields';

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { eyebrow, title, titleStyle, lineAbove, showIcons, icons } = attributes;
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
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="Title & Text" textDomain="cb-istp2027">
			<div className="cb-istp2027-editor-field-pair cb-istp2027-editor-field-pair--wide-first">
				<TextControl
					label={ __( 'Eyebrow (optional)', 'cb-istp2027' ) }
					value={ eyebrow }
					onChange={ ( value ) => setAttributes( { eyebrow: value } ) }
				/>
				<ToggleControl
					label={ __( 'Line above', 'cb-istp2027' ) }
					checked={ lineAbove }
					onChange={ ( value ) => setAttributes( { lineAbove: value } ) }
				/>
				<SelectControl
					label={ __( 'Title style', 'cb-istp2027' ) }
					value={ titleStyle || 'h2' }
					options={ [
						{ label: 'H2', value: 'h2' },
						{ label: 'H3', value: 'h3' },
					] }
					onChange={ ( value ) => setAttributes( { titleStyle: value } ) }
				/>
			</div>
			<ToggleControl
				label={ __( 'Icons', 'cb-istp2027' ) }
				help={ showIcons ? undefined : __( 'Small icon tiles above the title.', 'cb-istp2027' ) }
				checked={ showIcons }
				onChange={ ( value ) => setAttributes( { showIcons: value } ) }
			/>
			{ showIcons && (
				<RepeaterField
					label={ __( 'Icons (SVG or PNG, one colour)', 'cb-istp2027' ) }
					value={ icons }
					onChange={ ( value ) => setAttributes( { icons: value } ) }
					fields={ [ { name: 'icon', label: __( 'Icon', 'cb-istp2027' ), type: 'image' } ] }
					emptyRow={ { icon: 0, iconUrl: '' } }
				/>
			) }
			<TextControl
				label={ __( 'Title (h2)', 'cb-istp2027' ) }
				value={ title }
				onChange={ ( value ) => setAttributes( { title: value } ) }
			/>
			<div className="cb-istp2027-editor-field">
				<label className="cb-istp2027-editor-field__label">{ __( 'Text', 'cb-istp2027' ) }</label>
				<div { ...innerBlocksProps } />
			</div>
			<LinkFields attributes={ attributes } setAttributes={ setAttributes } />
		</EditorBlockShell>
	);
}
