import { __ } from '@wordpress/i18n';
import { useBlockProps, useInnerBlocksProps } from '@wordpress/block-editor';
import { TextControl, SelectControl } from '@wordpress/components';
import LinkFields from '../../_shared/LinkFields';
import EditorBlockShell from '../../_shared/EditorBlockShell';
import ImageField from '../../_shared/ImageField';

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { title, imageId, imageUrl, aspect, imageSide, textAlign } = attributes;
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
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="Text & Media" textDomain="cb-istp2027">
			<TextControl
				label={ __( 'Title (h2)', 'cb-istp2027' ) }
				value={ title }
				onChange={ ( value ) => setAttributes( { title: value } ) }
			/>
			<div className="cb-istp2027-editor-field">
				<label className="cb-istp2027-editor-field__label">{ __( 'Content', 'cb-istp2027' ) }</label>
				<div { ...innerBlocksProps } />
				<p className="description">
					{ __( 'Select text and use the Lede button in the toolbar for the larger intro style.', 'cb-istp2027' ) }
				</p>
			</div>
			<LinkFields attributes={ attributes } setAttributes={ setAttributes } />
			<ImageField
				label={ __( 'Image', 'cb-istp2027' ) }
				id={ imageId }
				url={ imageUrl }
				onSelect={ ( media ) => setAttributes( { imageId: media.id, imageUrl: media.url } ) }
				onClear={ () => setAttributes( { imageId: 0, imageUrl: '' } ) }
			/>
			<div className="cb-istp2027-editor-field-pair">
				<SelectControl
					label={ __( 'Image shape', 'cb-istp2027' ) }
					value={ aspect }
					options={ [
						{ label: __( '3:2', 'cb-istp2027' ), value: '3-2' },
						{ label: __( '16:9', 'cb-istp2027' ), value: '16-9' },
						{ label: __( '4:3', 'cb-istp2027' ), value: '4-3' },
						{ label: __( '1:1 (square)', 'cb-istp2027' ), value: '1-1' },
						{ label: __( '4:5 (portrait)', 'cb-istp2027' ), value: '4-5' },
						{ label: __( 'Native (as uploaded)', 'cb-istp2027' ), value: 'native' },
					] }
					onChange={ ( value ) => setAttributes( { aspect: value } ) }
				/>
				<SelectControl
					label={ __( 'Image position', 'cb-istp2027' ) }
					value={ imageSide }
					options={ [
						{ label: __( 'Image on the right', 'cb-istp2027' ), value: 'right' },
						{ label: __( 'Image on the left', 'cb-istp2027' ), value: 'left' },
					] }
					onChange={ ( value ) => setAttributes( { imageSide: value } ) }
				/>
			</div>
			<SelectControl
				label={ __( 'Text alignment', 'cb-istp2027' ) }
				value={ textAlign }
				options={ [
					{ label: __( 'Top', 'cb-istp2027' ), value: 'top' },
					{ label: __( 'Middle', 'cb-istp2027' ), value: 'middle' },
				] }
				onChange={ ( value ) => setAttributes( { textAlign: value } ) }
			/>
		</EditorBlockShell>
	);
}
